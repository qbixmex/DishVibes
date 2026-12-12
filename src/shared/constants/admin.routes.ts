export const ADMIN_ROUTES = {
  ROOT: '/admin',
  DASHBOARD: '/admin/dashboard',

  // CATEGORIES
  CATEGORIES: '/admin/categories',
  CATEGORIES_CREATE: '/admin/categories/create',
  CATEGORIES_SHOW: (id: string) => `/admin/categories/${id}`,
  CATEGORIES_EDIT: (id: string) => `/admin/categories/edit/${id}`,

  // DISHES
  DISHES: '/admin/dishes',
  DISHES_CREATE: '/admin/dishes/create',
  DISHES_SHOW: (id: string) => `/admin/dishes/${id}`,
  DISHES_EDIT: (id: string) => `/admin/dishes/edit/${id}`,

  // ORDERS
  ORDERS: '/admin/orders',
  ORDERS_CREATE: '/admin/orders/create/',
  ORDERS_SHOW: (id: string) => `/admin/orders/${id}`,
  ORDERS_EDIT: (id: string) => `/admin/orders/edit/${id}`,

  // MAILS
  MAILS: '/admin/mails',
  MAILS_SHOW: (id: string) => `/admin/mails/${id}`,

  // FEEDBACK
  FEEDBACK: '/admin/feedback',
  FEEDBACK_SHOW: (id: string) => `/admin/feedback/${id}`,

  // ORDERS
  QUESTIONS: '/admin/questions',
  QUESTIONS_CREATE: '/admin/questions/create/',
  QUESTIONS_SHOW: (id: string) => `/admin/questions/${id}`,
  QUESTIONS_EDIT: (id: string) => `/admin/questions/edit/${id}`,

  // ORDERS
  USERS: '/admin/users',
  USERS_CREATE: '/admin/users/create',
  USERS_SHOW: (id: string) => `/admin/users/${id}`,
  USERS_EDIT: (id: string) => `/admin/users/edit/${id}`,
};
