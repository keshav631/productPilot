const Report = require('../models/Report')
const { findOwnedProject } = require('./project.controller')
const { generateProductPlan } = require('../services/ai.service')

function sendError(res, status, message) {
  return res.status(status).json({ success: false, message })
}

async function generateProjectReport(req, res) {
  try {
    const result = await findOwnedProject(req.params.id, req.user._id)

    if (result.error) {
      return sendError(res, result.error.status, result.error.message)
    }

    const { project } = result

    let plan
    try {
      plan = await generateProductPlan(project.idea)
    } catch (error) {
      console.error('AI generate error:', error.response?.data || error.message)
      return sendError(
        res,
        503,
        'Unable to generate product plan. Please try again.'
      )
    }

    if (!plan || plan.success === false || !plan.executiveSummary) {
      return sendError(
        res,
        503,
        'Unable to generate product plan. Please try again.'
      )
    }

    const report = await Report.findOneAndUpdate(
      { projectId: project._id },
      {
        projectId: project._id,
        generatedContent: {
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
        },
      },
      {
        upsert: true,
        new: true,
        setDefaultsOnInsert: true,
        runValidators: true,
      }
    )

    return res.json({ success: true, report })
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

    const report = await Report.findOne({ projectId: result.project._id })

    if (!report) {
      return sendError(res, 404, 'Report not found')
    }

    return res.json({ success: true, report })
  } catch (error) {
    console.error('Get report error:', error.message)
    return sendError(res, 500, 'Failed to fetch report')
  }
}

module.exports = {
  generateProjectReport,
  getProjectReport,
}
