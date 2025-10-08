<template>
  <div
    class="min-h-screen bg-gradient-to-b from-gray-950 via-gray-900 to-gray-950 text-white flex flex-col items-center justify-center p-6"
  >
    <!-- Profile Card -->
    <div
      class="relative bg-gray-800 w-full max-w-3xl rounded-2xl shadow-2xl overflow-hidden text-center"
    >
      <!-- Profile Banner -->
      <div class="h-40 bg-gradient-to-r from-gray-900 to-gray-700"></div>

      <!-- Profile Content -->
      <div class="pb-8 px-8 -mt-16 flex flex-col items-center">
        <!-- Profile Image (centered) -->
        <div class="relative mb-4">
          <img
            :src="profilePhoto"
            alt="Profile Photo"
            class="w-32 h-32 rounded-full border-4 border-gray-800 object-cover shadow-lg"
          />
          <!-- Change photo button -->
          <label
            v-if="editMode"
            class="absolute bottom-0 right-0 bg-gray-900 text-white px-2 py-1 text-xs rounded cursor-pointer hover:bg-gray-700 transition"
          >
            Change
            <input
              type="file"
              accept="image/*"
              @change="handlePhotoUpload"
              class="hidden"
            />
          </label>
        </div>

        <!-- Profile Info -->
        <div class="text-center">
          <div v-if="!editMode">
            <h1 class="text-3xl font-bold mb-1">{{ name }}</h1>
            <p class="text-gray-400 mb-2">{{ email }}</p>
            <p class="text-gray-300">{{ course }}</p>
            <p class="text-gray-300 mb-4">{{ department }}</p>
          </div>

          <!-- Editable Fields -->
          <div v-else class="space-y-3 max-w-sm mx-auto">
            <input
              v-model="editableName"
              type="text"
              class="w-full p-2 rounded-lg text-black border border-gray-400 text-center"
            />
            <input
              v-model="editableCourse"
              type="text"
              class="w-full p-2 rounded-lg text-black border border-gray-400 text-center"
            />
            <input
              v-model="editableDepartment"
              type="text"
              class="w-full p-2 rounded-lg text-black border border-gray-400 text-center"
            />
          </div>

          <p class="text-gray-500 mt-3 text-sm">Member since: Sep 2025</p>

          <!-- Action Buttons -->
          <div class="mt-6">
            <button
              v-if="!editMode"
              @click="toggleEdit"
              class="px-6 py-2 rounded-full bg-yellow-400 text-black font-semibold hover:bg-yellow-300 transition"
            >
              Edit Profile
            </button>

            <div v-else class="flex items-center justify-center gap-3">
              <button
                @click="saveProfile"
                class="px-6 py-2 rounded-full bg-green-600 text-white font-semibold hover:bg-green-500 transition"
              >
                Save
              </button>
              <button
                @click="cancelEdit"
                class="px-6 py-2 rounded-full bg-gray-600 text-white font-semibold hover:bg-gray-500 transition"
              >
                Cancel
              </button>
            </div>

            <!-- Logout -->
            <RouterLink
              to="/"
              class="block mt-4 text-sm text-gray-400 hover:text-yellow-400 transition"
            >
              Logout
            </RouterLink>
          </div>
        </div>
      </div>

      <!-- User Stats -->
      <div
        class="bg-gray-900 py-4 grid grid-cols-3 text-center border-t border-gray-700"
      >
        <div>
          <p class="text-lg font-bold text-yellow-400">12</p>
          <p class="text-gray-400 text-sm">Items Reported</p>
        </div>
        <div>
          <p class="text-lg font-bold text-yellow-400">5</p>
          <p class="text-gray-400 text-sm">Items Found</p>
        </div>
        <div>
          <p class="text-lg font-bold text-yellow-400">2</p>
          <p class="text-gray-400 text-sm">Pending Claims</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";
import { RouterLink } from "vue-router";

// Mock user data
const name = ref("Andre Salvador");
const email = ref("andresalvador@email.com");
const course = ref("BS Information Technology");
const department = ref("College of Computing and Information Sciences");
const profilePhoto = ref("https://picsum.photos/id/1005/150/150");

const editableName = ref(name.value);
const editableCourse = ref(course.value);
const editableDepartment = ref(department.value);

const editMode = ref(false);

const toggleEdit = () => (editMode.value = true);
const cancelEdit = () => {
  editableName.value = name.value;
  editableCourse.value = course.value;
  editableDepartment.value = department.value;
  editMode.value = false;
};
const saveProfile = () => {
  name.value = editableName.value;
  course.value = editableCourse.value;
  department.value = editableDepartment.value;
  editMode.value = false;
  alert("Profile updated (mock only)");
};

const handlePhotoUpload = (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (event) => (profilePhoto.value = event.target.result);
  reader.readAsDataURL(file);
};
</script>
