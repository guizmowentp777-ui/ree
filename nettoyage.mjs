import {purge,store} from '../../server/data.mjs'
export default async function(){await purge(store())}
export const config={schedule:'16 3 * * *'}
