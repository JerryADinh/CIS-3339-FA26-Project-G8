import { createRouter, createWebHistory } from 'vue-router'
import { useLoggedInUserStore } from '../store/loggedInUser'

// make all paths and names lowercase for consistency
const routes = [
  {
    path: '/',
    component: () => import('../views/home.vue')
  },
  {
    path: "/login",
    name: "login",
    component: () => import('../views/login.vue')
  },
  {
    path: '/clientform',
    name: 'clientform',
    // Only editors can create clients
    meta: {
      requiresAuth: true,
      requiresEditor: true
    },
    component: () => import('../views/clientform.vue')
  },
  {
    path: '/findclient',
    name: 'findclient',
    meta: { requiresAuth: true },
    component: () => import('../views/findclient.vue')
  },
  {
    path: '/clientdetails/:id',
    name: 'clientdetails',
    meta: { requiresAuth: true },
    component: () => import('../views/clientdetails.vue')
  },
  {
    path: '/eventform',
    name: 'eventform',
    // Only editors can create events
    meta: {
      requiresAuth: true,
      requiresEditor: true
    },
    component: () => import('../views/eventform.vue')
  },
  {
    path: '/findevents',
    name: 'findevents',
    meta: { requiresAuth: true },
    component: () => import('../views/findevents.vue')
  },
  {
    path: '/eventdetails/:id',
    name: 'eventdetails',
    meta: { requiresAuth: true },
    component: () => import('../views/eventDetails.vue')
  },
  {
    path: '/serviceform',
    name: 'serviceform',
    // Only editors can create services
    meta: {
      requiresAuth: true,
      requiresEditor: true
    },
    component: () => import('../views/serviceform.vue')
  },
  {
    path: '/findservice',
    name: 'findservice',
    meta: { requiresAuth: true },
    component: () => import('../views/findservice.vue')
  },
  {
    path: '/servicedetails/:id',
    name: 'servicedetails',
    meta: { requiresAuth: true },
    component: () => import('../views/servicedetails.vue')
  }
]
const router = createRouter({
  history: createWebHistory(),
  routes
})

// protecting routes based on authentication and role
router.beforeEach((to) => {
  const store = useLoggedInUserStore();

  // re-validate the stored token on protected navigation: if it expired
  // while the app was open, restoreSession() clears the token and Pinia state.
  if (to.meta.requiresAuth && store.isLoggedIn) {
    store.restoreSession();
  }

  // checking whether the user is authenticated.
  if (to.meta.requiresAuth && !store.isLoggedIn) {
    return {
      path: '/login',
      query: { redirect: to.fullPath }
    };
  }

  // checking whether the page requires editor permissions.
  if (to.meta.requiresEditor && store.role !== 'editor') {
    return { path: '/' };
  }

  // allowing navigation when all requirements are satisfied.
  return true;
});

export default router