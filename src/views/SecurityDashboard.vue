<template>
  <div class="min-h-screen bg-gradient-to-b from-gray-950 via-gray-900 to-gray-950 animate-fade-in">
    <!-- Navbar -->
    <nav class="fixed top-0 left-0 w-full bg-gray-900 shadow-md z-50 flex justify-between items-center px-6 h-16">
      <h1 class="text-xl font-semibold text-brand-yellow">Security Dashboard</h1>
      <button
        @click="logout"
        class="px-4 py-2 rounded-lg bg-red-500 text-white hover:bg-red-600 transition"
      >
        Logout
      </button>
    </nav>

    <!-- Main Content -->
    <div class="pt-24 px-6">
      <!-- Tabs -->
      <div class="flex justify-center mb-6 space-x-4">
        <button
          v-for="tab in tabs"
          :key="tab"
          @click="activeTab = tab"
          class="px-4 py-2 rounded-lg transition"
          :class="activeTab === tab
            ? 'bg-yellow-500 text-black'
            : 'bg-gray-800 text-white hover:bg-gray-700'"
        >
          {{ tab }}
        </button>
      </div>

      <!-- Lost Reports -->
      <div v-if="activeTab === 'Lost Reports'">
        <div class="mb-4 flex justify-between items-center">
          <input
            v-model="lostSearch"
            type="text"
            placeholder="Search by Item Name"
            class="px-4 py-2 rounded-lg bg-gray-800 text-white w-64 focus:outline-none"
          />
        </div>
        <table class="min-w-full bg-gray-900 text-left text-sm text-gray-300 rounded-lg mb-6">
          <thead>
            <tr class="border-b border-gray-700">
              <th class="px-4 py-2">Image</th>
              <th class="px-4 py-2">Name</th>
              <th class="px-4 py-2">Brand/Color</th>
              <th class="px-4 py-2">Date Lost</th>
              <th class="px-4 py-2">Status</th>
              <th class="px-4 py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="item in filteredLostItems"
              :key="item.id"
              class="border-b border-gray-700"
            >
              <td class="px-4 py-2">
                <img
                  v-if="item.image_url"
                  :src="item.image_url"
                  alt="Item Image"
                  class="w-12 h-12 object-cover rounded"
                />
              </td>
              <td class="px-4 py-2">{{ item.name }}</td>
              <td class="px-4 py-2">
                <span v-if="item.brand"><strong>Brand:</strong> {{ item.brand }}</span>
                <span v-if="item.color" class="ml-2"><strong>Color:</strong> {{ item.color }}</span>
                <span v-if="!item.brand && !item.color">N/A</span>
              </td>
              <td class="px-4 py-2">{{ formatDate(item.datetime_ph) }}</td>
              <td class="px-4 py-2">{{ formatStatus(item.status) }}</td>
              <td class="px-4 py-2">
                <button
                  @click="viewItem(item, 'Lost')"
                  class="px-4 py-2 bg-yellow-500 text-black rounded hover:bg-yellow-600"
                >
                  View
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Found Reports -->
      <div v-if="activeTab === 'Found Reports'">
        <div class="mb-4 flex space-x-4 items-center">
          <input
            v-model="foundSearch"
            type="text"
            placeholder="Search by Item Name"
            class="px-4 py-2 rounded-lg bg-gray-800 text-white w-64 focus:outline-none"
          />
          <select
            v-model="foundStatusFilter"
            class="px-4 py-2 rounded-lg bg-gray-800 text-white focus:outline-none"
          >
            <option value="">All</option>
            <option value="pending">Pending</option>
            <option value="in_security_custody">In Security Custody</option>
            <option value="returned">Returned to Owner</option>
          </select>
        </div>
        <table class="min-w-full bg-gray-900 text-left text-sm text-gray-300 rounded-lg mb-6">
          <thead>
            <tr class="border-b border-gray-700">
              <th class="px-4 py-2">Image</th>
              <th class="px-4 py-2">Name</th>
              <th class="px-4 py-2">Brand/Color</th>
              <th class="px-4 py-2">Date Found</th>
              <th class="px-4 py-2">Status</th>
              <th class="px-4 py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="item in filteredFoundItems"
              :key="item.id"
              class="border-b border-gray-700"
            >
              <td class="px-4 py-2">
                <img
                  v-if="item.image_url"
                  :src="item.image_url"
                  alt="Item Image"
                  class="w-12 h-12 object-cover rounded"
                />
              </td>
              <td class="px-4 py-2">{{ item.name }}</td>
              <td class="px-4 py-2">
                <span v-if="item.brand"><strong>Brand:</strong> {{ item.brand }}</span>
                <span v-if="item.color" class="ml-2"><strong>Color:</strong> {{ item.color }}</span>
                <span v-if="!item.brand && !item.color">N/A</span>
              </td>
              <td class="px-4 py-2">{{ formatDate(item.datetime_ph) }}</td>
              <td class="px-4 py-2">{{ formatStatus(item.status) }}</td>
              <td class="px-4 py-2">
                <div class="flex space-x-2">
                  <button
                    @click="viewItem(item, 'Found')"
                    class="px-4 py-2 bg-yellow-500 text-black rounded hover:bg-yellow-600"
                  >
                    View
                  </button>
                  <button
                    v-if="item.status === 'pending'"
                    @click="openReviewModal(item)"
                    class="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600"
                  >
                    Mark Received
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Returned History -->
      <div v-if="activeTab === 'Returned History'">
        <table class="min-w-full bg-gray-900 text-left text-sm text-gray-300 rounded-lg mb-6">
          <thead>
            <tr class="border-b border-gray-700">
              <th class="px-4 py-2">Image</th>
              <th class="px-4 py-2">Name</th>
              <th class="px-4 py-2">Brand/Color</th>
              <th class="px-4 py-2">Return Date</th>
              <th class="px-4 py-2">Status</th>
              <th class="px-4 py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="item in returnedHistory"
              :key="item.id"
              class="border-b border-gray-700"
            >
              <td class="px-4 py-2">
                <img
                  v-if="item.image_url"
                  :src="item.image_url"
                  alt="Item Image"
                  class="w-12 h-12 object-cover rounded"
                />
              </td>
              <td class="px-4 py-2">{{ item.name }}</td>
              <td class="px-4 py-2">
                <span v-if="item.brand"><strong>Brand:</strong> {{ item.brand }}</span>
                <span v-if="item.color" class="ml-2"><strong>Color:</strong> {{ item.color }}</span>
                <span v-if="!item.brand && !item.color">N/A</span>
              </td>
              <td class="px-4 py-2">{{ formatDate(item.returnDate) }}</td>
              <td class="px-4 py-2">{{ formatStatus(item.status) }}</td>
              <td class="px-4 py-2">
                <button
                  @click="viewItem(item, 'Returned')"
                  class="px-4 py-2 bg-yellow-500 text-black rounded hover:bg-yellow-600"
                >
                  View
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Notifications -->
      <div v-if="activeTab === 'Notifications'">
        <div class="bg-gray-800 p-4 rounded-lg">
          <div v-for="(notification, index) in notifications" :key="index" class="text-gray-300 py-2">
            {{ notification }}
          </div>
        </div>
      </div>

      <!-- Item Detail Modal -->
      <div
        v-if="selectedItem"
        class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
      >
        <div class="bg-gray-900 text-white rounded-xl p-6 w-96 max-h-[90vh] overflow-y-auto">
          <h3 class="text-xl font-semibold mb-4">Item Details</h3>
          <img
            v-if="selectedItem.image_url"
            :src="selectedItem.image_url"
            alt="Item Image"
            class="w-full h-48 object-cover rounded mb-4"
          />
          <p><strong>Item Name:</strong> {{ selectedItem.name }}</p>
          <p v-if="selectedItem.brand || selectedItem.color" class="mt-1">
            <span v-if="selectedItem.brand"><strong>Brand:</strong> {{ selectedItem.brand }}</span>
            <span v-if="selectedItem.color" class="ml-2"><strong>Color:</strong> {{ selectedItem.color }}</span>
          </p>
          <p v-if="selectedItem.description" class="mt-2 text-gray-300 break-words whitespace-pre-wrap">
            <strong>Description:</strong>
            <span>
              {{ showFullDescription
                ? selectedItem.description
                : (selectedItem.description.slice(0, 100) + (selectedItem.description.length > 100 ? '...' : ''))
              }}
            </span>
            <button
              v-if="selectedItem.description.length > 100"
              @click="toggleDescription"
              class="ml-2 text-yellow-400 hover:underline"
            >
              {{ showFullDescription ? 'See Less' : 'See More' }}
            </button>
          </p>
          <p class="mt-2"><strong>Date & Time:</strong> {{ formatDate(selectedItem.datetime_ph) }}</p>
          <p><strong>Status:</strong> {{ formatStatus(selectedItem.status) }}</p>
          <div class="mt-6 flex justify-end">
            <button
              @click="closeModal"
              class="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
            >
              Close
            </button>
          </div>
        </div>
      </div>

      <!-- Review Modal -->
      <div v-if="reviewItem" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div class="bg-gray-900 text-white rounded-lg p-6 w-96 max-h-[90vh] overflow-y-auto">
          <h3 class="text-xl font-semibold mb-4">Review Item Before Confirm</h3>
          <img v-if="reviewItem.image_url" :src="reviewItem.image_url" alt="Item Image" class="w-full h-48 object-cover rounded mb-4" />
          <p><strong>Name:</strong> {{ reviewItem.name }}</p>
          <p v-if="reviewItem.brand || reviewItem.color">
            <span v-if="reviewItem.brand"><strong>Brand:</strong> {{ reviewItem.brand }}</span>
            <span v-if="reviewItem.color" class="ml-2"><strong>Color:</strong> {{ reviewItem.color }}</span>
          </p>
          <p v-if="reviewItem.description"><strong>Description:</strong> {{ reviewItem.description }}</p>
          <p><strong>Date Found:</strong> {{ formatDate(reviewItem.datetime_ph) }}</p>
          <p><strong>Status:</strong> {{ formatStatus(reviewItem.status) }}</p>

          <p class="mt-4 text-yellow-400 font-medium">
            By clicking <strong>Confirm Received</strong>, you acknowledge that this item has arrived and is now in your custody.
          </p>

          <div class="mt-6 flex justify-end space-x-2">
            <button @click="reviewItem = null" class="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600">Cancel</button>
            <button @click="confirmReceived" class="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600">Confirm Received</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { supabase } from '@/config/supabaseClient.js'

const router = useRouter()
const tabs = ['Lost Reports', 'Found Reports', 'Returned History', 'Notifications']
const activeTab = ref('Lost Reports')

const lostItems = ref([])
const foundItems = ref([])
const returnedHistory = ref([])
const notifications = ref([])

const lostSearch = ref('')
const foundSearch = ref('')
const foundStatusFilter = ref('')
const selectedItem = ref(null)
const showFullDescription = ref(false)
const reviewItem = ref(null)

const toggleDescription = () => { showFullDescription.value = !showFullDescription.value }
const viewItem = (item, type) => { selectedItem.value = { ...item, type }; showFullDescription.value = false }
const closeModal = () => { selectedItem.value = null; showFullDescription.value = false }

const formatDate = (datetime) => {
  if (!datetime) return ''
  return new Date(datetime).toLocaleString('en-PH', {
    timeZone: 'Asia/Manila',
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  })
}

// New function to format status
const formatStatus = (status) => {
  if (!status) return ''
  return status.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')
}

const fetchItems = async () => {
  const { data, error } = await supabase
    .from('items_ph')
    .select('*')
    .eq('category', 'General')
    .order('datetime_ph', { ascending: false })

  if (error) { console.error('Error fetching items:', error); return }

  data.forEach(item => {
    if (item.image_url && !item.image_url.startsWith('http')) {
      const { data: urlData } = supabase.storage.from('item-photos').getPublicUrl(`reports/${item.image_url}`)
      item.image_url = urlData?.publicUrl || ''
    }
  })

  lostItems.value = data.filter(item => item.type === 'lost')
  foundItems.value = data.filter(item => item.type === 'found')
}

onMounted(fetchItems)

const filteredLostItems = computed(() =>
  lostSearch.value
    ? lostItems.value.filter(item => item.name?.toLowerCase().includes(lostSearch.value.toLowerCase()))
    : lostItems.value
)

const filteredFoundItems = computed(() => {
  let items = foundItems.value
  if (foundStatusFilter.value) items = items.filter(item => item.status === foundStatusFilter.value)
  if (foundSearch.value) items = items.filter(item => item.name?.toLowerCase().includes(foundSearch.value.toLowerCase()))
  return items
})

const openReviewModal = (item) => { reviewItem.value = { ...item } }

const confirmReceived = async () => {
  if (!reviewItem.value) return

  reviewItem.value.status = 'in_security_custody'
  const index = foundItems.value.findIndex(i => i.id === reviewItem.value.id)
  if (index !== -1) foundItems.value[index] = { ...reviewItem.value }

  const { error } = await supabase
    .from('items_ph')
    .update({ status: 'in_security_custody' })
    .eq('id', reviewItem.value.id)

  if (error) console.error('Error updating status:', error)
  else notifications.value.push(`You have confirmed that "${reviewItem.value.name}" has arrived and is now in your custody.`)

  reviewItem.value = null
}

const logout = () => router.push('/login')
</script>

<style scoped>
.text-brand-yellow { color: #facc15; }
</style>
