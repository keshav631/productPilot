const mongoose = require('mongoose')

const roadmapPhaseSchema = new mongoose.Schema(
  {
    phase: { type: String, required: true },
    tasks: { type: [String], default: [] },
  },
  { _id: false }
)

const generatedContentSchema = new mongoose.Schema(
  {
    executiveSummary: { type: String, required: true },
    problemStatement: { type: String, required: true },
    targetAudience: { type: [String], default: [] },
    coreFeatures: { type: [String], default: [] },
    functionalRequirements: { type: [String], default: [] },
    nonFunctionalRequirements: { type: [String], default: [] },
    mvpScope: { type: [String], default: [] },
    roadmap: { type: [roadmapPhaseSchema], default: [] },
    marketOverview: { type: String, default: '' },
    industryTrends: { type: [String], default: [] },
    competitorInsights: { type: [String], default: [] },
    businessOpportunities: { type: [String], default: [] },
    potentialRisks: { type: [String], default: [] },
    primaryPersona: { type: mongoose.Schema.Types.Mixed, default: {} },
    secondaryPersona: { type: mongoose.Schema.Types.Mixed, default: {} },
    userStories: { type: [String], default: [] },
    userJourney: { type: [String], default: [] },
    mustHave: { type: [String], default: [] },
    shouldHave: { type: [String], default: [] },
    couldHave: { type: [String], default: [] },
    wontHave: { type: [String], default: [] },
    sprint1: { type: [String], default: [] },
    sprint2: { type: [String], default: [] },
    sprint3: { type: [String], default: [] },
    estimatedTimeline: { type: String, default: '' },
  },
  { _id: false }
)

const REPORT_STATUSES = [
  'GENERATED',
  'WAITING_FOR_REVIEW',
  'CHANGES_REQUESTED',
  'APPROVED',
]

const reportSchema = new mongoose.Schema(
  {
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: true,
      index: true,
    },
    generatedContent: {
      type: generatedContentSchema,
      required: true,
    },

    // --- Step 8: Human-in-the-Loop versioning ---
    // Every generate/feedback call inserts a new version instead of
    // overwriting the previous one; older versions are never deleted.
    version: {
      type: Number,
      required: true,
      default: 1,
    },
    parentVersionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Report',
      default: null,
    },
    status: {
      type: String,
      enum: {
        values: REPORT_STATUSES,
        message: 'Invalid report status',
      },
      default: 'GENERATED',
    },
    humanFeedback: {
      type: String,
      trim: true,
      default: '',
    },
    threadId: {
      type: String,
      required: true,
      index: true,
    },
    revisionCount: {
      type: Number,
      default: 0,
    },
    revisionLimitReached: {
      type: Boolean,
      default: false,
    },
    reviewScore: {
      type: Number,
      default: null,
    },
    reviewFeedback: {
      type: String,
      trim: true,
      default: '',
    },
  },
  {
    timestamps: true,
  }
)

reportSchema.index({ projectId: 1, version: -1 })
reportSchema.index({ projectId: 1, threadId: 1, version: 1 })

module.exports = mongoose.model('Report', reportSchema)
module.exports.REPORT_STATUSES = REPORT_STATUSES
