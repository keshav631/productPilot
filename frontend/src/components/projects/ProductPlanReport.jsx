import AudienceCard from '../report/AudienceCard'
import FeatureCard from '../report/FeatureCard'
import ReportCard from '../report/ReportCard'
import RequirementList from '../report/RequirementList'
import RoadmapTimeline from '../report/RoadmapTimeline'
import {
  contentToCopyText,
  parseAudience,
  parseFeature,
  parseNfr,
} from '../../utils/reportParsers'

function ProductPlanReport({ content }) {
  if (!content) return null

  const audiences = (content.targetAudience || []).map(parseAudience)
  const features = (content.coreFeatures || []).map(parseFeature)
  const nfrItems = (content.nonFunctionalRequirements || []).map(parseNfr)

  return (
    <div className="space-y-4">
      <ReportCard
        icon="ES"
        title="Executive Summary"
        subtitle="Vision, value, and impact"
        copyText={contentToCopyText('Executive Summary', content.executiveSummary)}
      >
        <p className="whitespace-pre-wrap text-sm leading-relaxed text-ink-muted">
          {content.executiveSummary}
        </p>
      </ReportCard>

      <ReportCard
        icon="PS"
        title="Problem Statement"
        subtitle="Why this product matters"
        copyText={contentToCopyText('Problem Statement', content.problemStatement)}
      >
        <p className="whitespace-pre-wrap text-sm leading-relaxed text-ink-muted">
          {content.problemStatement}
        </p>
      </ReportCard>

      <ReportCard
        icon="TA"
        title="Target Audience"
        subtitle={`${audiences.length} audience segment${audiences.length === 1 ? '' : 's'}`}
        copyText={contentToCopyText('Target Audience', content.targetAudience)}
      >
        <div className="grid gap-3 sm:grid-cols-2">
          {audiences.map((audience, index) => (
            <AudienceCard key={`${audience.name}-${index}`} audience={audience} />
          ))}
        </div>
      </ReportCard>

      <ReportCard
        icon="CF"
        title="Core Features"
        subtitle="Prioritized product capabilities"
        copyText={contentToCopyText('Core Features', content.coreFeatures)}
      >
        <div className="grid gap-3 sm:grid-cols-2">
          {features.map((feature, index) => (
            <FeatureCard key={`${feature.name}-${index}`} feature={feature} />
          ))}
        </div>
      </ReportCard>

      <ReportCard
        icon="FR"
        title="Functional Requirements"
        subtitle="What the system must do"
        copyText={contentToCopyText(
          'Functional Requirements',
          content.functionalRequirements
        )}
      >
        <RequirementList items={content.functionalRequirements} variant="check" />
      </ReportCard>

      <ReportCard
        icon="NF"
        title="Non Functional Requirements"
        subtitle="Quality attributes"
        copyText={contentToCopyText(
          'Non Functional Requirements',
          content.nonFunctionalRequirements
        )}
      >
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {nfrItems.map((item, index) => (
            <div
              key={`${item.label}-${index}`}
              className="rounded-2xl border border-border bg-surface-muted p-4"
            >
              <p className="text-xs font-semibold uppercase tracking-wide text-ink-subtle">
                {item.label}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                {item.value}
              </p>
            </div>
          ))}
        </div>
      </ReportCard>

      <ReportCard
        icon="MVP"
        title="MVP Scope"
        subtitle="Version 1 essentials only"
        copyText={contentToCopyText('MVP Scope', content.mvpScope)}
      >
        <RequirementList items={content.mvpScope} variant="check" />
      </ReportCard>

      <ReportCard
        icon="RM"
        title="Development Roadmap"
        subtitle="Phased delivery plan"
        copyText={contentToCopyText(
          'Development Roadmap',
          (content.roadmap || []).map(
            (phase) =>
              `${phase.phase}\n${(phase.tasks || []).map((task) => `- ${task}`).join('\n')}`
          )
        )}
      >
        <RoadmapTimeline phases={content.roadmap || []} />
      </ReportCard>

      {content.marketOverview ? (
        <ReportCard
          icon="MO"
          title="Market Overview"
          subtitle="Live research context"
          copyText={contentToCopyText('Market Overview', content.marketOverview)}
        >
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-ink-muted">
            {content.marketOverview}
          </p>
        </ReportCard>
      ) : null}

      {(content.industryTrends || []).length > 0 ? (
        <ReportCard
          icon="IT"
          title="Industry Trends"
          subtitle="Current market direction"
          copyText={contentToCopyText('Industry Trends', content.industryTrends)}
        >
          <RequirementList items={content.industryTrends} variant="check" />
        </ReportCard>
      ) : null}

      {(content.competitorInsights || []).length > 0 ? (
        <ReportCard
          icon="CI"
          title="Competitor Insights"
          subtitle="Alternatives and positioning"
          copyText={contentToCopyText(
            'Competitor Insights',
            content.competitorInsights
          )}
        >
          <RequirementList items={content.competitorInsights} variant="check" />
        </ReportCard>
      ) : null}

      {(content.businessOpportunities || []).length > 0 ? (
        <ReportCard
          icon="BO"
          title="Business Opportunities"
          subtitle="Where to focus first"
          copyText={contentToCopyText(
            'Business Opportunities',
            content.businessOpportunities
          )}
        >
          <RequirementList items={content.businessOpportunities} variant="check" />
        </ReportCard>
      ) : null}

      {(content.potentialRisks || []).length > 0 ? (
        <ReportCard
          icon="PR"
          title="Potential Risks"
          subtitle="What could go wrong"
          copyText={contentToCopyText('Potential Risks', content.potentialRisks)}
        >
          <RequirementList items={content.potentialRisks} variant="check" />
        </ReportCard>
      ) : null}
    </div>
  )
}

export default ProductPlanReport
