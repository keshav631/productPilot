const mongoose = require('mongoose')
const Report = require('../models/Report')
const { findOwnedProject } = require('./project.controller')
const { generateProductPlan, resumeProductPlan } = require('../services/ai.service')

const VALID_DECISIONS = ['APPROVE', 'REQUEST_CHANGES']

function sendError(res, status, message) {
  return res.status(status).json({ success: false, message })
}

function buildGeneratedContent(plan) {
  return {
    executiveSummary: plan.executiveSummary,
    problemStatement: plan.problemStatement,
    targetAudience: plan.targetAudience || [],
    coreFeatures: plan.coreFeatures || [],
    functionalRequirements: plan.functionalRequirements || [],
    nonFunctionalRequirements: plan.nonFunctionalRequirements || [],
    mvpScope: plan.mvpScope || [],
    roadmap: plan.roadmap || [],
    marketOverview: plan.marketOverview || '',
    industryTrends: plan.industryTrends || [],
    competitorInsights: plan.competitorInsights || [],
    businessOpportunities: plan.businessOpportunities || [],
    potentialRisks: plan.potentialRisks || [],
    primaryPersona: plan.primaryPersona || {},
    secondaryPersona: plan.secondaryPersona || {},
    userStories: plan.userStories || [],
    userJourney: plan.userJourney || [],
    mustHave: plan.mustHave || [],
    shouldHave: plan.shouldHave || [],
    couldHave: plan.couldHave || [],
    wontHave: plan.wontHave || [],
    sprint1: plan.sprint1 || [],
    sprint2: plan.sprint2 || [],
    sprint3: plan.sprint3 || [],
    estimatedTimeline: plan.estimatedTimeline || '',
  }
}

async function getVersionsList(projectId, threadId) {
  return Report.find({ projectId, threadId })
    .sort({ version: 1 })
    .select('_id version status')
}

async function generateProjectReport(req, res) {
  try {
    const result = await findOwnedProject(req.params.id, req.user._id)

    if (result.error) {
      return sendError(res, result.error.status, result.error.message)
    }

    const { project } = result

    let aiResult
    try {
      aiResult = await generateProductPlan(project.idea)
    } catch (error) {
      console.error('AI generate error:', error.response?.data || error.message)
      return sendError(
        res,
        503,
        'Unable to generate product plan. Please try again.'
      )
    }

    const plan = aiResult?.report

    if (!aiResult || aiResult.success === false || !plan?.executiveSummary || !aiResult.thread_id) {
      return sendError(
        res,
        503,
        'Unable to generate product plan. Please try again.'
      )
    }

    // Step 8: every "Generate" click starts a brand new HITL workflow
    // (fresh thread_id, version 1) - this is intentionally distinct from
    // "Request Changes", which continues the same thread/version chain.
    const report = await Report.create({
      projectId: project._id,
      generatedContent: buildGeneratedContent(plan),
      version: 1,
      parentVersionId: null,
      status: aiResult.status,
      threadId: aiResult.thread_id,
      revisionCount: aiResult.revision_count || 0,
      revisionLimitReached: Boolean(aiResult.revision_limit_reached),
      reviewScore: aiResult.review?.score ?? null,
      reviewFeedback: aiResult.review?.feedback || '',
    })

    const versions = await getVersionsList(project._id, aiResult.thread_id)

    return res.json({ success: true, report, versions })
  } catch (error) {
    console.error('Generate report error:', error.message)
    return sendError(
      res,
      500,
      'Unable to generate product plan. Please try again.'
    )
  }
}

async function getProjectReport(req, res) {
  try {
    const result = await findOwnedProject(req.params.id, req.user._id)

    if (result.error) {
      return sendError(res, result.error.status, result.error.message)
    }

    const latest = await Report.findOne({ projectId: result.project._id }).sort({
      version: -1,
    })

    if (!latest) {
      return sendError(res, 404, 'Report not found')
    }

    const requestedVersion = parseInt(req.query.version, 10)
    let report = latest
    if (Number.isInteger(requestedVersion) && requestedVersion !== latest.version) {
      const specific = await Report.findOne({
        projectId: result.project._id,
        version: requestedVersion,
      })
      if (specific) {
        report = specific
      }
    }

    const versions = await getVersionsList(result.project._id, latest.threadId)

    return res.json({
      success: true,
      report,
      versions,
      isLatest: report.version === latest.version,
    })
  } catch (error) {
    console.error('Get report error:', error.message)
    return sendError(res, 500, 'Failed to fetch report')
  }
}

async function submitFeedback(req, res) {
  try {
    const result = await findOwnedProject(req.params.id, req.user._id)

    if (result.error) {
      return sendError(res, result.error.status, result.error.message)
    }

    const { project } = result
    const decision = typeof req.body?.decision === 'string' ? req.body.decision.trim().toUpperCase() : ''
    const feedback = typeof req.body?.feedback === 'string' ? req.body.feedback.trim() : ''

    // Fast-fail guard only; the AI service's Pydantic schema is the
    // authoritative validation for this value.
    if (!VALID_DECISIONS.includes(decision)) {
      return sendError(res, 400, 'decision must be APPROVE or REQUEST_CHANGES')
    }

    const latest = await Report.findOne({ projectId: project._id }).sort({ version: -1 })

    if (!latest) {
      return sendError(res, 404, 'Report not found')
    }

    if (latest.status !== 'WAITING_FOR_REVIEW') {
      return sendError(res, 409, 'This report is not currently awaiting human review')
    }

    let aiResult
    try {
      aiResult = await resumeProductPlan(latest.threadId, decision, feedback)
    } catch (error) {
      console.error('AI resume error:', error.response?.data || error.message)
      // Leave the previous version untouched - the workflow itself never
      // resumed, so there is nothing new to persist.
      return sendError(res, 503, 'Unable to process your feedback. Please try again.')
    }

    const plan = aiResult?.report

    if (!aiResult || aiResult.success === false || !plan?.executiveSummary) {
      return sendError(res, 503, 'Unable to process your feedback. Please try again.')
    }

    // Only "WAITING_FOR_REVIEW" means the graph actually re-ran the
    // selected agents and produced new content - that's the only case that
    // warrants a new version. APPROVE (graph ended, content unchanged) and
    // a REQUEST_CHANGES that hit the revision cap (also ended, content
    // unchanged - the request was rejected, nothing was regenerated) both
    // just update the existing latest version's status in place.
    const producedNewContent = aiResult.status === 'WAITING_FOR_REVIEW'

    let savedReport
    let persistWarning = null

    if (producedNewContent) {
      const newVersionData = {
        projectId: project._id,
        generatedContent: buildGeneratedContent(plan),
        version: latest.version + 1,
        parentVersionId: latest._id,
        status: aiResult.status,
        humanFeedback: feedback,
        threadId: latest.threadId,
        revisionCount: aiResult.revision_count || 0,
        revisionLimitReached: Boolean(aiResult.revision_limit_reached),
        reviewScore: aiResult.review?.score ?? null,
        reviewFeedback: aiResult.review?.feedback || '',
      }

      // The AI workflow's interrupt is one-shot/already consumed at this
      // point - if persisting the new version fails, still return the
      // fresh content to the caller (with a warning) instead of losing it.
      try {
        savedReport = await Report.create(newVersionData)
      } catch (persistError) {
        console.error(
          'CRITICAL: AI workflow resumed successfully but failed to persist new version:',
          persistError.message
        )
        persistWarning =
          'Your feedback was processed, but saving the new version failed. Please refresh; if the new version is missing, you may need to try again.'
        savedReport = { ...newVersionData, _id: new mongoose.Types.ObjectId() }
      }
    } else {
      latest.status = aiResult.status
      latest.revisionCount = aiResult.revision_count || latest.revisionCount
      latest.revisionLimitReached = Boolean(aiResult.revision_limit_reached)
      latest.reviewScore = aiResult.review?.score ?? latest.reviewScore
      latest.reviewFeedback = aiResult.review?.feedback || latest.reviewFeedback
      if (decision === 'REQUEST_CHANGES') {
        // Record what was asked even though the revision cap rejected it.
        latest.humanFeedback = feedback
      }

      try {
        savedReport = await latest.save()
      } catch (persistError) {
        console.error(
          'CRITICAL: AI workflow resumed successfully but failed to persist status update:',
          persistError.message
        )
        persistWarning =
          'Your feedback was processed, but saving the updated status failed. Please refresh.'
        savedReport = latest
      }
    }

    const versions = await getVersionsList(project._id, latest.threadId)
    const response = { success: true, report: savedReport, versions }
    if (persistWarning) {
      response.warning = persistWarning
    }

    return res.json(response)
  } catch (error) {
    console.error('Submit feedback error:', error.message)
    return sendError(res, 500, 'Failed to submit feedback')
  }
}

module.exports = {
  generateProjectReport,
  getProjectReport,
  submitFeedback,
}
