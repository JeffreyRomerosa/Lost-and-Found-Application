<template>  
  <div class="min-h-screen flex flex-col items-center justify-center p-6 bg-gradient-to-b from-gray-950 via-gray-900 to-gray-950 animate-fade-in">
    <h2 class="text-2xl font-semibold mb-6 text-center">Report an Item</h2>

    <!-- Buttons -->
    <div
      class="space-y-4 mb-6 w-full max-w-md sm:max-w-lg lg:max-w-xl"
      v-if="!submitted"
    >
      <button
        @click="toggleForm('lost')"
        class="w-full py-4 rounded-xl bg-green-500 text-black text-center hover:bg-gray-500 hover:text-white transition"
      >
        Report Lost Item
      </button>
      <button
        @click="toggleForm('found')"
        class="w-full py-4 rounded-xl bg-green-500 text-black text-center hover:bg-gray-500 hover:text-white transition"
      >
        Report Found Item
      </button>
    </div>

    <!-- Success Message -->
    <div
      v-if="submitted"
      class="bg-gray-900 p-6 rounded-xl text-center w-full max-w-md sm:max-w-lg lg:max-w-xl"
    >
      <h3 class="text-xl font-semibold text-green-400 mb-4">
        ✅ Report Successfully Submitted!
      </h3>
      <p class="text-gray-400 mb-4">Here are the details of your report:</p>

      <!-- Summary Card -->
      <div class="bg-gray-800 p-4 rounded-lg flex items-start space-x-4">
        <img
          v-if="submittedData.preview"
          :src="submittedData.preview"
          alt="Item"
          class="w-20 h-20 object-cover rounded-lg border border-gray-700"
        />
        <div class="text-left text-sm">
          <p><span class="font-semibold">Name:</span> {{ submittedData.name }}</p>
          <p><span class="font-semibold">Color:</span> {{ submittedData.color }}</p>
          <p><span class="font-semibold">Last Seen:</span> {{ submittedData.lastSeen }}</p>
          <p v-if="submittedData.office">
            <span class="font-semibold">Office:</span> {{ submittedData.office }}
          </p>
        </div>
      </div>

      <!-- Reset button -->
      <button
        @click="resetForm"
        class="mt-6 px-6 py-2 rounded-lg bg-brand-yellow text-black font-medium hover:bg-yellow-400 transition"
      >
        Back
      </button>
    </div>

    <!-- Lost Item Form -->
    <form
      v-if="showLost && !submitted"
      @submit.prevent="submitLost"
      class="bg-gray-900 p-6 rounded-xl space-y-4 w-full max-w-md sm:max-w-lg lg:max-w-xl pb-24"
    >
      <h3 class="text-lg font-semibold mb-2">Report Lost Item</h3>

      <!-- File Upload + Preview -->
      <div>
        <input
          type="file"
          @change="handleFileUpload($event, 'lost')"
          class="w-full text-sm text-gray-400"
        />
        <div v-if="lostForm.preview" class="mt-2 space-y-2">
          <img
            :src="lostForm.preview"
            alt="Preview"
            class="w-20 h-20 object-cover rounded-lg border border-gray-700"
          />
          <button
            type="button"
            @click="removePhoto('lost')"
            class="px-3 py-1 text-xs bg-red-500 text-white rounded hover:bg-red-600 transition"
          >
            Remove Photo
          </button>
        </div>
      </div>

      <input
        v-model="lostForm.name"
        type="text"
        placeholder="Name of the Item"
        class="w-full px-4 py-2.5 rounded-lg bg-gray-800 border border-gray-700 outline-none focus:ring-2 focus:ring-brand-yellow"
      />
      <input
        v-model="lostForm.color"
        type="text"
        placeholder="Color"
        class="w-full px-4 py-2.5 rounded-lg bg-gray-800 border border-gray-700 outline-none focus:ring-2 focus:ring-brand-yellow"
      />
      <input
        v-model="lostForm.lastSeen"
        type="text"
        placeholder="Where was it last seen?"
        class="w-full px-4 py-2.5 rounded-lg bg-gray-800 border border-gray-700 outline-none focus:ring-2 focus:ring-brand-yellow"
      />

      <button
        type="submit"
        class="w-full py-2.5 rounded-lg bg-brand-yellow text-black font-medium hover:bg-yellow-400 transition"
      >
        Submit Report
      </button>
    </form>

    <!-- Found Item Form -->
    <form
      v-if="showFound && !submitted"
      @submit.prevent="submitFound"
      class="bg-gray-900 p-6 rounded-xl space-y-4 w-full max-w-md sm:max-w-lg lg:max-w-xl pb-24"
    >
      <h3 class="text-lg font-semibold mb-2">Report Found Item</h3>
      <p class="text-sm text-gray-400 mb-2">
        Please surrender the found item to the <strong>Security Office</strong> or <strong>OSAS</strong>.
      </p>

      <!-- File Upload + Preview -->
      <div>
        <input
          type="file"
          @change="handleFileUpload($event, 'found')"
          class="w-full text-sm text-gray-400"
        />
        <div v-if="foundForm.preview" class="mt-2 space-y-2">
          <img
            :src="foundForm.preview"
            alt="Preview"
            class="w-20 h-20 object-cover rounded-lg border border-gray-700"
          />
          <button
            type="button"
            @click="removePhoto('found')"
            class="px-3 py-1 text-xs bg-red-500 text-white rounded hover:bg-red-600 transition"
          >
            Remove Photo
          </button>
        </div>
      </div>

      <input
        v-model="foundForm.name"
        type="text"
        placeholder="Name of the Item"
        class="w-full px-4 py-2.5 rounded-lg bg-gray-800 border border-gray-700 outline-none focus:ring-2 focus:ring-brand-yellow"
      />
      <input
        v-model="foundForm.color"
        type="text"
        placeholder="Color"
        class="w-full px-4 py-2.5 rounded-lg bg-gray-800 border border-gray-700 outline-none focus:ring-2 focus:ring-brand-yellow"
      />
      <input
        v-model="foundForm.lastSeen"
        type="text"
        placeholder="Where was it found?"
        class="w-full px-4 py-2.5 rounded-lg bg-gray-800 border border-gray-700 outline-none focus:ring-2 focus:ring-brand-yellow"
      />

      <select
        v-model="foundForm.office"
        class="w-full px-4 py-2.5 rounded-lg bg-gray-800 border border-gray-700 text-gray-300 outline-none focus:ring-2 focus:ring-brand-yellow"
      >
        <option disabled value="">Select Office Returned</option>
        <option>Security Office</option>
        <option>OSAS</option>
      </select>

      <button
        type="submit"
        class="w-full py-2.5 rounded-lg bg-brand-yellow text-black font-medium hover:bg-yellow-400 transition"
      >
        Submit Report
      </button>
    </form>
  </div>
  
</template>


<script setup>
import { ref, reactive } from "vue"

const showLost = ref(false)
const showFound = ref(false)
const submitted = ref(false)
const submittedData = ref({})

// Lost form state
const lostForm = reactive({
  name: "",
  color: "",
  lastSeen: "",
  photo: null,
  preview: null,
})

// Found form state
const foundForm = reactive({
  name: "",
  color: "",
  lastSeen: "",
  office: "",
  photo: null,
  preview: null,
})

function toggleForm(type) {
  if (type === "lost") {
    showLost.value = !showLost.value
    showFound.value = false
  } else if (type === "found") {
    showFound.value = !showFound.value
    showLost.value = false
  }
}

function handleFileUpload(event, type) {
  const file = event.target.files[0]
  if (!file) return

  const reader = new FileReader()
  reader.onload = (e) => {
    if (type === "lost") {
      lostForm.photo = file
      lostForm.preview = e.target.result
    }
    if (type === "found") {
      foundForm.photo = file
      foundForm.preview = e.target.result
    }
  }
  reader.readAsDataURL(file)
}

// Remove photo
function removePhoto(type) {
  if (type === "lost") {
    lostForm.photo = null
    lostForm.preview = null
  }
  if (type === "found") {
    foundForm.photo = null
    foundForm.preview = null
  }
}

function submitLost() {
  submittedData.value = { ...lostForm }
  submitted.value = true
}

function submitFound() {
  submittedData.value = { ...foundForm }
  submitted.value = true
}

function resetForm() {
  submitted.value = false
  submittedData.value = {}
  Object.assign(lostForm, { name: "", color: "", lastSeen: "", photo: null, preview: null })
  Object.assign(foundForm, { name: "", color: "", lastSeen: "", office: "", photo: null, preview: null })
  showLost.value = false
  showFound.value = false
}
</script>
