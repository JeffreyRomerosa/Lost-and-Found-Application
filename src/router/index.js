import { createRouter, createWebHistory } from "vue-router";

import Landing from "@/views/LandingPage.vue";
import Login from "@/views/LoginPage.vue";
import Register from "@/views/RegisterPage.vue";
import Home from "@/views/HomeView.vue";
import Report from "@/views/ReportPage.vue";
import LostDetails from "@/views/LostDetails.vue";
import Search from "@/views/SearchPage.vue";
import Profile from "@/views/UserProfile.vue";
import Notifications from "@/views/NotificationsPage.vue";
import MatchItem from "@/views/MatchItem.vue";

const routes = [
  { path: "/", component: Landing },
  { path: "/login", component: Login },
  { path: "/register", component: Register },
  { path: "/home", component: Home },
  { path: "/report", component: Report },
  { path: "/lost/:id", component: LostDetails },
  { path: "/search", component: Search },
  { path: "/profile", component: Profile },
  { path: "/notifications", component: Notifications },
  { path: "/match/:id", component: MatchItem },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

export default router;
