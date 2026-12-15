import { createClient } from '@aws-amplifygen3/backend-client-js'

// Created when the app loads, before the router mounts: the client has to see the
// sign-in parameters that come back in the address after Google.
export const backend = __BACKEND_URL__ && __BACKEND_KEY__ ? createClient(__BACKEND_URL__, __BACKEND_KEY__) : null
