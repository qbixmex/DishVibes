/**
 * Builds the page sequence rendered by the pagination component.
 *
 * Up to seven pages are listed in full. With more pages, the sequence keeps the
 * first and last pages and a small window around the current one, filling the
 * gaps with `'...'` so the control stays a fixed width. The function assumes
 * `currentPage` is within `1..totalPages` and does not clamp invalid input, so
 * validate the page before calling it.
 *
 * @param currentPage - 1-based page currently displayed.
 * @param totalPages - Total number of pages available.
 * @returns Ordered page numbers with `'...'` placeholders.
 *
 * @example
 * generatePagination(1, 3); // [1, 2, 3]
 * generatePagination(2, 10); // [1, 2, 3, '...', 9, 10]
 * generatePagination(5, 10); // [1, '...', 4, 5, 6, '...', 10]
 */
export const generatePagination = (currentPage: number, totalPages: number) => {
  // If the total number of pages is 7 or less,
  // display all pages without any ellipsis.
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  // If the current page is among the first 3 pages,
  // show the first 3, an ellipsis, and the last 2 pages.
  if (currentPage <= 3) {
    return [1, 2, 3, '...', totalPages - 1, totalPages];
  }

  // If the current page is among the last 3 pages,
  // show the first 2, an ellipsis, and the last 3 pages.
  if (currentPage >= totalPages - 2) {
    return [1, 2, '...', totalPages - 2, totalPages - 1, totalPages];
  }

  // If the current page is somewhere in the middle,
  // show the first page, an ellipsis, the current page and its neighbors,
  // another ellipsis, and the last page.
  return [
    1,
    '...',
    currentPage - 1,
    currentPage,
    currentPage + 1,
    '...',
    totalPages,
  ];
};

