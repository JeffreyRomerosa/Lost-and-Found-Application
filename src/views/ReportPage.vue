<template>
  <div class="min-h-screen flex flex-col items-center justify-center p-6 bg-gradient-to-b from-gray-950 via-gray-900 to-gray-950 animate-fade-in">
    <h2 class="text-2xl font-semibold mb-6 text-center">Report an Item</h2>

    <!-- Back Button -->
    <div v-if="!submitted" class="w-full max-w-md sm:max-w-lg lg:max-w-xl flex justify-end mb-4">
      <button @click="goBack" class="px-4 py-2 rounded-lg bg-gray-700 text-white text-sm hover:bg-gray-600 transition">
        ← Back
      </button>
    </div>

    <!-- Step 1: Lost or Found -->
    <div v-if="step === 1 && !submitted && !reviewing" class="space-y-4 mb-6 w-full max-w-md sm:max-w-lg lg:max-w-xl">
      <button @click="selectType('lost')" class="w-full py-4 rounded-xl bg-green-500 text-black text-center hover:bg-gray-500 hover:text-white transition">Report Lost Item</button>
      <button @click="selectType('found')" class="w-full py-4 rounded-xl bg-green-500 text-black text-center hover:bg-gray-500 hover:text-white transition">Report Found Item</button>
    </div>

    <!-- Step 2: ID or General -->
    <div v-if="step === 2 && !submitted && !reviewing" class="space-y-4 mb-6 w-full max-w-md sm:max-w-lg lg:max-w-xl">
      <button @click="selectCategory('id')" class="w-full py-4 rounded-xl bg-yellow-500 text-black text-center hover:bg-gray-500 hover:text-white transition">
        {{ reportType === 'lost' ? 'Lost ID' : 'Found ID' }}
      </button>
      <button @click="selectCategory('general')" class="w-full py-4 rounded-xl bg-yellow-500 text-black text-center hover:bg-gray-500 hover:text-white transition">
        {{ reportType === 'lost' ? 'Lost General Item' : 'Found General Item' }}
      </button>
    </div>

    <!-- Step 3: ID Form -->
    <form v-if="step === 3 && itemCategory === 'id' && !reviewing && !submitted" @submit.prevent="prepareReview" class="bg-gray-900 p-6 rounded-xl space-y-4 w-full max-w-md sm:max-w-lg lg:max-w-xl pb-24">
      <h3 class="text-lg font-semibold mb-2">{{ reportType === 'lost' ? 'Lost ID Report' : 'Found ID Report' }}</h3>

      <label class="block text-gray-300 text-sm">Upload Photo:</label>
      <input type="file" accept="image/*" capture="environment" @change="handleImage($event, 'id')" class="w-full text-sm text-gray-400" />
      <div v-if="idForm.preview" class="mt-2 space-y-2">
        <img :src="idForm.preview" alt="Preview" class="w-20 h-20 object-cover rounded-lg border border-gray-700" />
        <button type="button" @click="removeImage('id')" class="px-3 py-1 text-xs bg-red-500 text-white rounded hover:bg-red-600 transition">Remove Photo</button>
      </div>

      <label class="block text-gray-300 text-sm">Student Name:</label>
      <input v-model="idForm.name" type="text" class="input-field" required />

      <label class="block text-gray-300 text-sm">Student ID (123-45678):</label>
      <input v-model="idForm.studentId" type="text" @input="formatStudentId" class="input-field" required />

      <label class="block text-gray-300 text-sm">Course / Program:</label>
      <input v-model="idForm.course" type="text" class="input-field" required />

      <label class="block text-gray-300 text-sm">{{ reportType === 'lost' ? 'Date & Time Lost:' : 'Date & Time Found:' }}</label>
      <input v-model="idForm.dateTime" type="datetime-local" class="input-field" required />

      <label class="block text-gray-300 text-sm">{{ reportType === 'lost' ? 'Location Lost:' : 'Location Found:' }}</label>
      <input v-model="idForm.location" type="text" class="input-field" required />

      <label class="block text-gray-300 text-sm">Description (optional):</label>
      <textarea v-model="idForm.description" class="input-field"></textarea>

      <button type="submit" class="w-full py-2.5 rounded-lg bg-brand-yellow text-black font-medium hover:bg-yellow-400 transition">Submit Report</button>
    </form>

    <!-- Step 3: General Item Form -->
    <form v-if="step === 3 && itemCategory === 'general' && !reviewing && !submitted" @submit.prevent="prepareReview" class="bg-gray-900 p-6 rounded-xl space-y-4 w-full max-w-md sm:max-w-lg lg:max-w-xl pb-24">
      <h3 class="text-lg font-semibold mb-2">{{ reportType === 'lost' ? 'Lost Item Report' : 'Found Item Report' }}</h3>

      <label class="block text-gray-300 text-sm">Upload Photo:</label>
      <input type="file" accept="image/*" capture="environment" @change="handleImage($event, 'general')" class="w-full text-sm text-gray-400" />
      <div v-if="generalForm.preview" class="mt-2 space-y-2">
        <img :src="generalForm.preview" alt="Preview" class="w-20 h-20 object-cover rounded-lg border border-gray-700" />
        <button type="button" @click="removeImage('general')" class="px-3 py-1 text-xs bg-red-500 text-white rounded hover:bg-red-600 transition">Remove Photo</button>
      </div>

      <label class="block text-gray-300 text-sm">Item Name:</label>
      <input v-model="generalForm.name" type="text" class="input-field" @input="filterSuggestions" list="item-suggestions" required />
      <datalist id="item-suggestions">
        <option v-for="item in filteredSuggestions" :key="item" :value="item" />
      </datalist>

      <label class="block text-gray-300 text-sm">Brand (optional):</label>
      <input v-model="generalForm.brand" type="text" class="input-field" />

      <label class="block text-gray-300 text-sm">Color:</label>
      <input v-model="generalForm.color" type="text" class="input-field" />

      <div v-if="showSmartphoneCover">
        <label class="block text-gray-300 text-sm">Does the smartphone have a cover?</label>
        <select v-model="generalForm.cover" class="input-field">
          <option value="">Select</option>
          <option value="No Cover">No Cover</option>
          <option value="Color: Black">Black</option>
          <option value="Color: White">White</option>
          <option value="Color: Red">Red</option>
          <option value="Color: Blue">Blue</option>
          <option value="Other">Other</option>
        </select>
      </div>

      <label class="block text-gray-300 text-sm">{{ reportType === 'lost' ? 'Date & Time Lost:' : 'Date & Time Found:' }}</label>
      <input v-model="generalForm.dateTime" type="datetime-local" class="input-field" required />

      <label class="block text-gray-300 text-sm">{{ reportType === 'lost' ? 'Location Lost:' : 'Location Found:' }}</label>
      <input v-model="generalForm.location" type="text" class="input-field" required />

      <label class="block text-gray-300 text-sm">Description (optional):</label>
      <textarea v-model="generalForm.description" class="input-field"></textarea>

      <button type="submit" class="w-full py-2.5 rounded-lg bg-brand-yellow text-black font-medium hover:bg-yellow-400 transition">Submit Report</button>
    </form>

    <!-- Review Step -->
    <div v-if="reviewing && !submitted" class="bg-gray-900 p-6 rounded-xl text-center w-full max-w-md sm:max-w-lg lg:max-w-xl">
      <h3 class="text-xl font-semibold text-yellow-400 mb-4">Review Your Report</h3>
      <div class="bg-gray-800 p-4 rounded-lg space-y-3 text-left max-h-[500px] overflow-auto">
        <div v-if="reviewData.preview" class="flex justify-center mb-3">
          <img :src="reviewData.preview" alt="Item Preview" class="w-40 h-40 object-cover rounded-lg border border-gray-700" />
        </div>
        <p class="text-gray-300"><strong>Type:</strong> {{ reviewData.type }}</p>
        <p class="text-gray-300"><strong>Category:</strong> {{ reviewData.category }}</p>
        <p class="text-gray-300"><strong>Name:</strong> {{ reviewData.name }}</p>
        <p class="text-gray-300" v-if="reviewData.studentId"><strong>Student ID:</strong> {{ reviewData.studentId }}</p>
        <p class="text-gray-300" v-if="reviewData.course"><strong>Course/Program:</strong> {{ reviewData.course }}</p>
        <p class="text-gray-300" v-if="reviewData.brand"><strong>Brand:</strong> {{ reviewData.brand }}</p>
        <p class="text-gray-300" v-if="reviewData.cover"><strong>Cover:</strong> {{ reviewData.cover }}</p>
        <p class="text-gray-300"><strong>Date & Time:</strong> {{ formatDateTime(reviewData.dateTime) }}</p>
        <p class="text-gray-300"><strong>Location:</strong> {{ reviewData.location }}</p>

        <div v-if="reviewData.description" class="text-gray-300 break-words whitespace-pre-wrap">
          <strong>Description:</strong>
          <span>
            {{ showFullDescription ? reviewData.description : reviewData.description.slice(0, 100) + (reviewData.description.length > 100 ? "..." : "") }}
          </span>
          <button v-if="reviewData.description.length > 100" @click="showFullDescription = !showFullDescription"
            class="ml-2 text-yellow-400 text-sm font-medium hover:underline">
            {{ showFullDescription ? "See Less" : "See More" }}
          </button>
        </div>
      </div>
      <div class="mt-6 flex justify-center space-x-4">
        <button @click="confirmSubmit" class="px-6 py-2 rounded-lg bg-green-500 text-black font-medium hover:bg-green-600 transition">Confirm</button>
        <button @click="editForm" class="px-6 py-2 rounded-lg bg-gray-500 text-white font-medium hover:bg-gray-600 transition">Edit</button>
      </div>
    </div>

    <!-- ✅ Success Step with distinct messages -->
    <div v-if="submitted" class="bg-gray-900 p-6 rounded-xl text-center w-full max-w-md sm:max-w-lg lg:max-w-xl">
      <h3 class="text-xl font-semibold text-green-400 mb-4">✅ Report Successfully Submitted!</h3>

      <p class="text-gray-300 mb-4 leading-relaxed">
        Thank you for taking the time to report this item. 🙏<br>
        <template v-if="reviewData.type === 'found' && reviewData.category.toLowerCase() === 'id'">
          Kindly ensure that the <strong>found ID</strong> is turned over to the <strong>OSAS Department</strong> for proper verification and safekeeping.
        </template>
        <template v-else-if="reviewData.type === 'found' && reviewData.category.toLowerCase() === 'general'">
          Kindly ensure that the <strong>found general item</strong> is turned over to the <strong>Security Office</strong> for proper verification and safekeeping.
        </template>
        <template v-else>
          Your report has been successfully submitted and recorded.
        </template>
        <br><br>
        Your cooperation helps us return lost belongings more efficiently and maintain a trustworthy campus environment. 💚
      </p>

      <div v-if="reviewData.preview" class="flex justify-center mb-4">
        <img :src="reviewData.preview" alt="Submitted Item" class="w-40 h-40 object-cover rounded-lg border border-gray-700" />
      </div>

      <button @click="resetForm" class="mt-6 px-6 py-2 rounded-lg bg-brand-yellow text-black font-medium hover:bg-yellow-400 transition">Back</button>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from "vue";
import { useRouter } from "vue-router";
import { supabase } from "@/config/supabaseClient.js";

const router = useRouter();
const step = ref(1);
const reportType = ref(null);
const itemCategory = ref(null);
const reviewing = ref(false);
const submitted = ref(false);
const reviewData = ref({});
const showFullDescription = ref(false);

const allSuggestions = [
  "Airpods","Backpack","Cap","Eyeglasses","Flash Drive","Handbag","Handheld Mini Fan",
  "Headphone","Helmet","Laptop","Laptop Briefcase","Laptop Charger","Motorcycle keys",
  "Phone Charger","Powerbank","Scientific Calculator","Sling bag","Smart Watch","Smartphone",
  "Sunglasses","T-square Ruler","Tablet","Tote bag","Tumbler","Umbrella","Wallet","Watch"
];
const filteredSuggestions = ref(allSuggestions);

const idForm = reactive({ name: "", studentId: "", course: "", dateTime: "", location: "", description: "", photo: null, preview: null });
const generalForm = reactive({ name: "", brand: "", color: "", dateTime: "", location: "", description: "", photo: null, preview: null, cover: "" });

function selectType(type) { reportType.value = type; step.value = 2; }
function selectCategory(category) { itemCategory.value = category; step.value = 3; }
function goBack() {
  if (step.value === 3) step.value = 2;
  else if (step.value === 2) step.value = 1;
  else router.push("/userdashboard");
}
function formatStudentId() { idForm.studentId = idForm.studentId.replace(/\D/g,"").replace(/^(\d{3})(\d{0,5})$/,"$1-$2"); }
function handleImage(event, type) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => { 
    if(type==='id'){ idForm.photo=file; idForm.preview=e.target.result; } 
    else { generalForm.photo=file; generalForm.preview=e.target.result; } 
  };
  reader.readAsDataURL(file);
}
function removeImage(type){
  if(type==='id') Object.assign(idForm,{ photo:null, preview:null });
  else Object.assign(generalForm,{ photo:null, preview:null, cover:"" });
}
const showSmartphoneCover = computed(()=> generalForm.name.toLowerCase().includes("smartphone"));
function filterSuggestions(){
  const query = generalForm.name.toLowerCase();
  filteredSuggestions.value = allSuggestions.filter(item=>item.toLowerCase().includes(query));
}

function prepareReview(){
  if(itemCategory.value==='id' && (!idForm.name||!idForm.studentId||!idForm.course||!idForm.dateTime||!idForm.location)){
    alert("Please fill all required fields for the ID Report."); return;
  }
  if(itemCategory.value==='general' && (!generalForm.name||!generalForm.color||!generalForm.dateTime||!generalForm.location)){
    alert("Please fill all required fields for the General Item Report."); return;
  }
  reviewData.value = itemCategory.value==='id'
    ? { ...idForm, type: reportType.value, category:"ID" }
    : { ...generalForm, type: reportType.value, category:"General" };
  reviewing.value=true;
  showFullDescription.value=false;
}

async function submitReport(){
  try {
    let photoUrl = null;
    const file = itemCategory.value==='id'? idForm.photo : generalForm.photo;

    if(file){
      const filePath = `reports/${Date.now()}-${file.name}`;
      const { error: uploadError } = await supabase.storage.from("item-photos").upload(filePath, file, {
        cacheControl: "3600",
        upsert: false,
      });
      if(uploadError) throw uploadError;

      const { data: urlData } = supabase.storage.from("item-photos").getPublicUrl(filePath);
      photoUrl = urlData.publicUrl;
    }

    const insertData = itemCategory.value==='id'
      ? { name:idForm.name, student_id:idForm.studentId, course:idForm.course, datetime: new Date(idForm.dateTime).toISOString(), location:idForm.location, description:idForm.description, type:reportType.value, category:"ID", image_url:photoUrl }
      : { name:generalForm.name, brand:generalForm.brand, color:generalForm.color, datetime: new Date(generalForm.dateTime).toISOString(), location:generalForm.location, description:generalForm.description, type:reportType.value, category:"General", cover:generalForm.cover, image_url:photoUrl };

    const { data, error } = await supabase.from("items").insert([insertData]).select();
    if(error) throw error;

    console.log("Report submitted:", data[0]);
    submitted.value=true;
    reviewing.value=false;
  } catch(err){
    console.error("Error submitting report:", err.message);
    alert("Error submitting report. Please try again.");
  }
}

function confirmSubmit(){ submitReport(); }
function editForm(){ reviewing.value=false; showFullDescription.value=false; }
function resetForm(){
  step.value=1; reportType.value=null; itemCategory.value=null; submitted.value=false; reviewing.value=false; showFullDescription.value=false;
  Object.assign(idForm,{ name:"", studentId:"", course:"", dateTime:"", location:"", description:"", photo:null, preview:null });
  Object.assign(generalForm,{ name:"", brand:"", color:"", dateTime:"", location:"", description:"", photo:null, preview:null, cover:"" });
}
function formatDateTime(datetime){ return new Date(datetime).toLocaleString("en-US",{ dateStyle:"medium", timeStyle:"short" }); }
</script>

<style scoped>
.input-field {
  @apply w-full p-2.5 rounded-lg bg-gray-800 text-white text-sm border border-gray-700 focus:ring-2 focus:ring-yellow-400 outline-none transition;
}
</style>
