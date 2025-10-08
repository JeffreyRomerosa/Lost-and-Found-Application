import { createRouter, createWebHistory } from "vue-router";

import Landing from "@/views/LandingPage.vue";
import Login from "@/views/LoginPage.vue";
import Register from "@/views/RegisterPage.vue";
import Report from "@/views/ReportPage.vue";
import LostDetails from "@/views/LostDetails.vue";
import Search from "@/views/SearchPage.vue";
import Profile from "@/views/UserProfile.vue";
import Notifications from "@/views/NotificationsPage.vue";
import MatchItem from "@/views/MatchItem.vue";
import UserDashboard from "@/views/UserDashboard.vue";
import MatchDetails from "@/views/match/MatchDetails.vue"; 
import OSASDashboard from "@/views/OSASDashboard.vue"; 
import SecurityDashboard from "@/views/SecurityDashboard.vue"; 
import AuthCallback from "@/views/AuthCallback.vue"; // ✅ Added AuthCallback page

const routes = [
  { path: "/", component: Landing },
  { path: "/login", component: Login },
  { path: "/register", component: Register },
  { path: "/report", component: Report },
  { path: "/lost/:id", component: LostDetails },
  { path: "/search", component: Search },
  { path: "/profile", component: Profile },
  { path: "/notifications", component: Notifications },
  { path: "/match/:id", component: MatchItem },
  { path: "/userdashboard", name: "UserDashboard", component: UserDashboard },
  { path: "/match-details", name: "MatchDetails", component: MatchDetails }, 
  { path: "/osas-dashboard", name: "OSASDashboard", component: OSASDashboard }, 
  { path: "/security-dashboard", name: "SecurityDashboard", component: SecurityDashboard },
  { path: "/auth/callback", name: "AuthCallback", component: AuthCallback }, // ✅ New route for OAuth redirect
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

export default router;
