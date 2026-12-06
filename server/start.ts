import { createCmsRuntime, createCmsServer } from './cms-server.ts'

import { createIntakeRuntime } from './intake-postgres.ts'

const port = Number(process.env.PORT ?? 4182)
const host = process.env.HOST ?? '127.0.0.1'
const origin = new URL(process.env.PUBLIC_ORIGIN ?? 'http://127.0.0.1:' + port).origin
const { store, services } = createCmsRuntime(process.env)
const intake = createIntakeRuntime(process.env)
const server = await createCmsServer({ ...intake, origin, store, services, indexing: process.env.PUBLIC_INDEXING === 'true' })

server.listen(port, host, () => console.log('Distrik Berisik tersedia di ' + origin))
for (const signal of ['SIGINT', 'SIGTERM']) process.once(signal, () => server.close(() => { void Promise.all([store?.close(), intake.intakeWriter?.close(), intake.intakeReview?.close()]) }))
