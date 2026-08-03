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

function personaCopyText(title, persona) {
  if (!persona || !persona.name) return ''
  return [
    title,
    `Name: ${persona.name}`,
    `Age: ${persona.age || ''}`,
    `Occupation: ${persona.occupation || ''}`,
    `Tech Comfort: ${persona.techComfort || ''}`,
    `Goals: ${(persona.goals || []).join('; ')}`,
    `Pain Points: ${(persona.painPoints || []).join('; ')}`,
    `Motivations: ${(persona.motivations || []).join('; ')}`,
    `Devices: ${(persona.preferredDevices || []).join(', ')}`,
  ].join('\n')
}

function PersonaDetails({ persona }) {
  if (!persona?.name) return null

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-subtle">
            Name
          </p>
          <p className="mt-1 text-sm text-ink-muted">{persona.name}</p>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-subtle">
            Age
          </p>
          <p className="mt-1 text-sm text-ink-muted">{persona.age || '—'}</p>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-subtle">
            Occupation
          </p>
          <p className="mt-1 text-sm text-ink-muted">{persona.occupation || '—'}</p>
        </div>
      </div>

      {(persona.goals || []).length > 0 ? (
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-subtle">
            Goals
          </p>
          <RequirementList items={persona.goals} variant="check" />
        </div>
      ) : null}

      {(persona.painPoints || []).length > 0 ? (
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-subtle">
            Pain Points
          </p>
          <RequirementList items={persona.painPoints} variant="check" />
        </div>
      ) : null}

      {(persona.motivations || []).length > 0 ? (
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-subtle">
            Motivations
          </p>
          <RequirementList items={persona.motivations} variant="check" />
        </div>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-subtle">
            Preferred Devices
          </p>
          <p className="mt-1 text-sm text-ink-muted">
            {(persona.preferredDevices || []).join(', ') || '—'}
          </p>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-subtle">
            Tech Comfort
          </p>
          <p className="mt-1 text-sm text-ink-muted">{persona.techComfort || '—'}</p>
        </div>
      </div>
    </div>
  )
}

function ProductPlanReport({ content }) {
  if (!content) return null

  const audiences = (content.targetAudience || []).map(parseAudience)
  const features = (content.coreFeatures || []).map(parseFeature)
  const nfrItems = (content.nonFunctionalRequirements || []).map(parseNfr)
  const primaryPersona = content.primaryPersona || {}
  const secondaryPersona = content.secondaryPersona || {}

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

      {primaryPersona?.name ? (
        <ReportCard
          icon="P1"
          title="Primary Persona"
          subtitle={primaryPersona.occupation || 'Key user'}
          copyText={personaCopyText('Primary Persona', primaryPersona)}
        >
          <PersonaDetails persona={primaryPersona} />
        </ReportCard>
      ) : null}

      {secondaryPersona?.name ? (
        <ReportCard
          icon="P2"
          title="Secondary Persona"
          subtitle={secondaryPersona.occupation || 'Supporting user'}
          copyText={personaCopyText('Secondary Persona', secondaryPersona)}
        >
          <PersonaDetails persona={secondaryPersona} />
        </ReportCard>
      ) : null}

      {(content.userStories || []).length > 0 ? (
        <ReportCard
          icon="US"
          title="User Stories"
          subtitle="Jobs to be done"
          copyText={contentToCopyText('User Stories', content.userStories)}
        >
          <RequirementList items={content.userStories} variant="check" />
        </ReportCard>
      ) : null}

      {(content.userJourney || []).length > 0 ? (
        <ReportCard
          icon="UJ"
          title="User Journey"
          subtitle="Simple path through the product"
          copyText={contentToCopyText('User Journey', content.userJourney)}
        >
          <ol className="space-y-2">
            {(content.userJourney || []).map((step, index) => (
              <li
                key={`${step}-${index}`}
                className="flex items-start gap-3 text-sm text-ink-muted"
              >
                <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-border text-xs font-semibold text-ink">
                  {index + 1}
                </span>
                <span className="leading-relaxed">{step}</span>
              </li>
            ))}
          </ol>
        </ReportCard>
      ) : null}

      {(content.mustHave || []).length > 0 ? (
        <ReportCard
          icon="MH"
          title="Must Have"
          subtitle="MVP-critical features"
          copyText={contentToCopyText('Must Have', content.mustHave)}
        >
          <RequirementList items={content.mustHave} variant="check" />
        </ReportCard>
      ) : null}

      {(content.shouldHave || []).length > 0 ? (
        <ReportCard
          icon="SH"
          title="Should Have"
          subtitle="High-value near-term features"
          copyText={contentToCopyText('Should Have', content.shouldHave)}
        >
          <RequirementList items={content.shouldHave} variant="check" />
        </ReportCard>
      ) : null}

      {(content.couldHave || []).length > 0 ? (
        <ReportCard
          icon="CH"
          title="Could Have"
          subtitle="Nice-to-have later"
          copyText={contentToCopyText('Could Have', content.couldHave)}
        >
          <RequirementList items={content.couldHave} variant="check" />
        </ReportCard>
      ) : null}

      {(content.wontHave || []).length > 0 ? (
        <ReportCard
          icon="WH"
          title="Won't Have"
          subtitle="Explicitly out of scope for now"
          copyText={contentToCopyText("Won't Have", content.wontHave)}
        >
          <RequirementList items={content.wontHave} variant="check" />
        </ReportCard>
      ) : null}

      {(content.sprint1 || []).length > 0 ? (
        <ReportCard
          icon="S1"
          title="Sprint 1"
          subtitle="Foundation"
          copyText={contentToCopyText('Sprint 1', content.sprint1)}
        >
          <RequirementList items={content.sprint1} variant="check" />
        </ReportCard>
      ) : null}

      {(content.sprint2 || []).length > 0 ? (
        <ReportCard
          icon="S2"
          title="Sprint 2"
          subtitle="Core product"
          copyText={contentToCopyText('Sprint 2', content.sprint2)}
        >
          <RequirementList items={content.sprint2} variant="check" />
        </ReportCard>
      ) : null}

      {(content.sprint3 || []).length > 0 ? (
        <ReportCard
          icon="S3"
          title="Sprint 3"
          subtitle="Hardening and launch"
          copyText={contentToCopyText('Sprint 3', content.sprint3)}
        >
          <RequirementList items={content.sprint3} variant="check" />
        </ReportCard>
      ) : null}

      {content.estimatedTimeline ? (
        <ReportCard
          icon="TL"
          title="Timeline"
          subtitle="Estimated delivery window"
          copyText={contentToCopyText('Timeline', content.estimatedTimeline)}
        >
          <p className="text-sm leading-relaxed text-ink-muted">
            {content.estimatedTimeline}
          </p>
        </ReportCard>
      ) : null}
    </div>
  )
}

export default ProductPlanReport
