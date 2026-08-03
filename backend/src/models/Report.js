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

const reportSchema = new mongoose.Schema(
  {
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: true,
      unique: true,
      index: true,
    },
    generatedContent: {
      type: generatedContentSchema,
      required: true,
    },
  },
  {
    timestamps: true,
  }
)

module.exports = mongoose.model('Report', reportSchema)
