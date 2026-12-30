import { createApp } from 'vue';
import { createPinia } from 'pinia';
import 'iconify-icon';
import App from './App.vue';
import router from './router';
import { useProfileStore } from './stores/profileStore';
import './styles/main.css';

const app = createApp(App);
const pinia = createPinia();

app.use(pinia);

// Initialize persisted profiles, theme, language and sound before mounting router
const profileStore = useProfileStore();
profileStore.init();

app.use(router);
app.mount('#app');
