import type { Prisma } from '@/generated/prisma/client';
import { prisma } from '@/lib/prisma';
import type { MailDetails, MailSummary } from '@/shared/interfaces/mail.interface';

export const MAILS_PER_PAGE = 10;

const mailSummarySelect = {
  id: true,
  fullName: true,
  email: true,
  isRead: true,
  createdAt: true,
} satisfies Prisma.ContactMessageSelect;

const mailDetailsSelect = {
  ...mailSummarySelect,
  phone: true,
  message: true,
  readAt: true,
} satisfies Prisma.ContactMessageSelect;

type SelectedMailSummary = Prisma.ContactMessageGetPayload<{
  select: typeof mailSummarySelect;
}>;

type SelectedMailDetails = Prisma.ContactMessageGetPayload<{
  select: typeof mailDetailsSelect;
}>;

const toMailSummary = (mail: SelectedMailSummary): MailSummary => mail;

const toMailDetails = (mail: SelectedMailDetails): MailDetails => mail;

export type MailsQuery = Readonly<{
  searchTerm?: string;
  page?: number;
  take?: number | 'all';
}>;

export type MailsPageResult = Readonly<{
  mails: MailSummary[];
  currentPage: number;
  totalPages: number;
  total: number;
}>;

/**
 * Queries contact messages for the admin mails table.
 *
 * Results are always ordered newest first (`createdAt` then `id` descending).
 * `searchTerm` is matched case-insensitively against name, email, phone and
 * message. When `take` is a number the query runs a count plus a paginated
 * page: `page` is clamped to the available range and `totalPages` is at least
 * 1. With `take: 'all'` no count or pagination is applied, `total` is the
 * number of returned rows and `currentPage`/`totalPages` stay at their
 * defaults (`1`). Prisma errors are not caught.
 *
 * @param [query] - Query options: `searchTerm` defaults to `''`, `page` to `1` and `take` to `MAILS_PER_PAGE`.
 * @returns Summary rows together with `currentPage`, `totalPages` and `total`.
 *
 * @example
 * const { mails, currentPage, totalPages, total } = await findMails({
 *   searchTerm: 'jane',
 *   page: 2,
 *   take: 10,
 * });
 *
 * console.log(mails.length, currentPage, totalPages, total);
 */
export const findMails = async ({
  searchTerm = '',
  page = 1,
  take = MAILS_PER_PAGE,
}: MailsQuery = {}): Promise<MailsPageResult> => {
  const term = searchTerm.trim();

  const where: Prisma.ContactMessageWhereInput = term
    ? {
        OR: [
          { fullName: { contains: term, mode: 'insensitive' } },
          { email: { contains: term, mode: 'insensitive' } },
          { phone: { contains: term, mode: 'insensitive' } },
          { message: { contains: term, mode: 'insensitive' } },
        ],
      }
    : {};

  let total = 0;
  let totalPages = 1;
  let currentPage = 1;

  if (take !== 'all') {
    total = await prisma.contactMessage.count({ where });

    totalPages = Math.max(1, Math.ceil(total / take));
    currentPage = Math.min(Math.max(page, 1), totalPages);
  }

  const mails = await prisma.contactMessage.findMany({
    where,
    select: mailSummarySelect,
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    ...(take === 'all' ? {} : { skip: (currentPage - 1) * take, take }),
  });

  if (take === 'all') {
    total = mails.length;
  }

  return {
    mails: mails.map(toMailSummary),
    currentPage,
    totalPages,
    total,
  };
};

/**
 * Fetches a single contact message including its body for the details page.
 *
 * Returns `null` when no row matches the id. Prisma errors are not caught here;
 * the API wrapper converts them into a `{ ok: false }` result.
 *
 * @param id - Id of the contact message to look up.
 * @returns The mail details, or `null` when it does not exist.
 *
 * @example
 * const mail = await findMailById('cm_123');
 *
 * if (!mail) console.warn('Mail not found');
 */
export const findMailById = async (id: string): Promise<MailDetails | null> => {
  const mail = await prisma.contactMessage.findUnique({
    where: { id },
    select: mailDetailsSelect,
  });

  return mail ? toMailDetails(mail) : null;
};

/**
 * Updates the read state of a contact message.
 *
 * Sets `isRead` to the given value and stores the current timestamp in `readAt`
 * when marking it as read, or clears `readAt` when marking it as unread. Uses
 * a bulk update, so a missing id is not an error: it returns `false` instead.
 * Prisma errors are not caught.
 *
 * @param id - Id of the contact message to update.
 * @param isRead - `true` to mark as read, `false` to mark as unread.
 * @returns `true` when a row was updated, `false` when no mail matched the id.
 *
 * @example
 * const updated = await updateMailReadState('cm_123', true);
 *
 * if (!updated) console.warn('Mail not found');
 */
export const updateMailReadState = async (
  id: string,
  isRead: boolean,
): Promise<boolean> => {
  const { count } = await prisma.contactMessage.updateMany({
    where: { id },
    data: {
      isRead,
      readAt: isRead ? new Date() : null,
    },
  });

  return count > 0;
};

/**
 * Deletes a contact message by id.
 *
 * Uses a bulk delete so a missing row is not an error: it returns `false`
 * instead of throwing. Prisma errors are not caught here.
 *
 * @param id - Id of the contact message to delete.
 * @returns `true` when a row was deleted, `false` when no mail matched the id.
 *
 * @example
 * const deleted = await removeMail('cm_123');
 *
 * if (!deleted) console.warn('Mail not found');
 */
export const removeMail = async (id: string): Promise<boolean> => {
  const { count } = await prisma.contactMessage.deleteMany({ where: { id } });

  return count > 0;
};
