export { fetchMailsApi } from './fetch-mails.api';
export type { FetchMailsApiResult, MailSummary } from './fetch-mails.api';
export { fetchMailsCached } from './fetch-mails-cached';
export type { CacheInput, ResponseFetchAction } from './fetch-mails-cached';
export { fetchMailApi } from './fetch-mail.api';
export type { FetchMailApiResult } from './fetch-mail.api';
export { fetchMailCached } from './fetch-mail-cached';
export { updateMailReadStateApi } from './update-mail-read-state.api';
export type { UpdateMailReadStateApiResult } from './update-mail-read-state.api';
export { deleteMailApi } from './delete-mail.api';
export type { DeleteMailApiResult } from './delete-mail.api';
export { MAILS_CACHE_TAG, mailCacheTag } from './cache-tags';
export {
  MAILS_PER_PAGE,
  findMailById,
  findMails,
  removeMail,
  updateMailReadState,
} from './mails.repository';
export type {
  MailsPageResult,
  MailsQuery,
} from './mails.repository';
