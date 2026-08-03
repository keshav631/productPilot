import { Link } from 'react-router-dom'
import Logo from '../components/common/Logo'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'
import Container from '../components/ui/Container'
import SectionTitle from '../components/ui/SectionTitle'

const features = [
  {
    title: 'PRDs & Specs',
    description:
      'Generate clear product requirements, user stories, and technical specifications in minutes.',
  },
  {
    title: 'Roadmaps & Sprints',
    description:
      'Turn ideas into sequenced feature roadmaps and sprint-ready delivery plans.',
  },
  {
    title: 'API & Data Design',
    description:
      'Produce API contracts and database designs that engineering teams can ship against.',
  },
]

function Home() {
  return (
    <div className="min-h-screen">
      <header className="border-b border-border/70 bg-white/70 backdrop-blur-md">
        <Container className="flex h-16 items-center justify-between">
          <Logo />
          <div className="flex items-center gap-2">
            <Link to="/login">
              <Button variant="ghost" size="sm">
                Login
              </Button>
            </Link>
            <Link to="/signup">
              <Button size="sm">Get Started</Button>
            </Link>
          </div>
        </Container>
      </header>

      <section className="relative overflow-hidden pb-20 pt-16 sm:pb-28 sm:pt-24">
        <div
          className="pointer-events-none absolute inset-0 -z-10"
          aria-hidden
        >
          <div className="absolute left-1/2 top-0 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-accent/5 blur-3xl" />
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#e5e5e5_1px,transparent_1px),linear-gradient(to_bottom,#e5e5e5_1px,transparent_1px)] bg-[size:64px_64px] opacity-[0.35] [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_70%)]" />
        </div>

        <Container className="text-center">
          <p className="mb-5 inline-flex items-center rounded-full border border-border bg-white px-3 py-1 text-xs font-medium text-ink-muted shadow-sm">
            AI Product Manager for startups
          </p>
          <h1 className="mx-auto max-w-4xl font-display text-4xl font-bold leading-[1.1] tracking-tight text-ink sm:text-5xl lg:text-6xl">
            Turn Startup Ideas into Complete Product Plans with AI
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-ink-muted sm:text-lg">
            ProductPilot uses autonomous AI agents to generate PRDs, feature
            roadmaps, API specifications, database designs, sprint plans and
            more.
          </p>
          <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link to="/signup">
              <Button size="lg">Get Started</Button>
            </Link>
            <Link to="/login">
              <Button variant="secondary" size="lg">
                Login
              </Button>
            </Link>
          </div>
        </Container>
      </section>

      <section className="border-t border-border bg-white py-20">
        <Container>
          <SectionTitle
            title="Everything you need to plan a product"
            subtitle="From first idea to execution-ready artifacts — structured, consistent, and ready for your team."
            className="text-center sm:mx-auto sm:max-w-2xl"
          />
          <div className="grid gap-5 md:grid-cols-3">
            {features.map((feature) => (
              <Card
                key={feature.title}
                className="transition-transform duration-200 hover:-translate-y-0.5"
              >
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-neutral-100 text-sm font-semibold text-ink">
                  {feature.title.charAt(0)}
                </div>
                <h3 className="font-display text-lg font-semibold text-ink">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                  {feature.description}
                </p>
              </Card>
            ))}
          </div>
        </Container>
      </section>

      <section className="border-t border-border py-20">
        <Container>
          <Card className="relative overflow-hidden bg-ink text-white">
            <div
              className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-accent/30 blur-3xl"
              aria-hidden
            />
            <div className="relative flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
              <div>
                <h2 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
                  Ready to plan your next product?
                </h2>
                <p className="mt-2 max-w-xl text-sm text-neutral-300 sm:text-base">
                  Create an account and start turning ideas into complete product
                  plans.
                </p>
              </div>
              <Link to="/signup">
                <Button
                  variant="secondary"
                  size="lg"
                  className="border-transparent bg-white text-ink hover:bg-neutral-100"
                >
                  Get Started
                </Button>
              </Link>
            </div>
          </Card>
        </Container>
      </section>

      <footer className="border-t border-border bg-white py-10">
        <Container className="flex flex-col items-center justify-between gap-4 sm:flex-row">
          <Logo size="sm" />
          <p className="text-sm text-ink-subtle">
            © {new Date().getFullYear()} ProductPilot. All rights reserved.
          </p>
        </Container>
      </footer>
    </div>
  )
}

export default Home
