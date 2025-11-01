import { createRouter, createWebHistory } from "vue-router";

import Landing from "@/views/LandingPage.vue";
import Login from "@/views/LoginPage.vue";
import Register from "@/views/RegisterPage.vue";
import DevLogin from "@/views/DevLogin.vue"; // ✅ Development login
import Report from "@/views/ReportPage.vue";
import LostDetails from "@/views/LostDetails.vue";
import Search from "@/views/SearchPage.vue";
import Profile from "@/views/UserProfile.vue";
import Notifications from "@/views/NotificationsPage.vue";
import MatchItem from "@/views/MatchItem.vue";
import UserDashboard from "@/views/UserDashboard.vue";
import MatchDetails from "@/views/match/MatchDetails.vue"; 
import SecurityDashboard from "@/views/SecurityDashboard.vue"; 
import AdminDashboard from "@/views/AdminDashboard.vue"; // ✅ Import Admin Dashboard
import AuthCallback from "@/views/AuthCallback.vue"; // ✅ Added AuthCallback page
import ViewProfile from "@/views/ViewProfile.vue"; // <-- read-only profile page

const routes = [
  { path: "/", component: Landing },
  { path: "/login", component: Login },
  { path: "/register", component: Register },
  { path: "/dev-login", component: DevLogin }, // ✅ Development login route
  { path: "/report", component: Report },
  { path: "/lost/:id", component: LostDetails },
  { path: "/search", component: Search },
  { path: "/profile/:id?", component: Profile },
  { path: "/notifications", component: Notifications },
  { path: "/match/:id", component: MatchItem },
  { path: "/userdashboard", name: "UserDashboard", component: UserDashboard },
  { path: "/match-details", name: "MatchDetails", component: MatchDetails }, 
  { path: "/security-dashboard", name: "SecurityDashboard", component: SecurityDashboard },
  { path: "/admin-dashboard", name: "AdminDashboard", component: AdminDashboard }, // ✅ Admin route
  { path: "/auth/callback", name: "AuthCallback", component: AuthCallback }, // ✅ OAuth redirect
  { path: "/view-profile/:id?", name: "ViewProfile", component: ViewProfile, meta: { requiresAuth: true } },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

// Navigation Guard
router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  // Require login
  if (to.meta.requiresAuth && !token) {
    return next('/login');
  }

  // Prevent going back to login if already logged in
  if (to.path === '/login' && token) {
    if (user.role === 'university_member') return next('/userdashboard');
    else if (user.role === 'security') return next('/security-dashboard');
    else return next();
  }

  next();
});

export default router;
