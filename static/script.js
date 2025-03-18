
import Home from './components/Home.js'
import Login from './components/Login.js'
import Register from './components/Register.js'
import NavBar from './components/NavBar.js'
import Foot from './components/Foot.js'
import Dashboard from './components/Dashboard.js'
import Admin from './components/Admin.js'
import Quiz from './components/Quiz.js'
import Summary from './components/Summary.js'
import Userquiz from './components/Userquiz.js'
import Scores from './components/Scores.js'
import Usersummary from './components/Usersummary.js'

const routes=[
    {path: '/',component: Home},
    {path: '/login',component: Login},
    {path: '/register',component: Register},
    {path: '/dashboard',component: Dashboard},
    {path: '/admin',component: Admin},
    {path: '/quiz',component: Quiz},
    {path: '/summary',component: Summary},
    {path: '/userquiz/:id',name:'userquiz', component: Userquiz},
    {path: '/scores',component: Scores},
    {path: '/usersummary',component: Usersummary},
];



const router = VueRouter.createRouter({
    history: VueRouter.createWebHashHistory(),
    routes
})

const app = Vue.createApp({
    router,
    components:{
        "nav-bar":NavBar,
        "foot":Foot
    },
    template:`
    <div class="container" >
        <nav-bar :LoggedinVal="LoggedinVal" :Loggedinadmin="Loggedinadmin" @logout="logged"></nav-bar>
        <router-view @logok="logged"></router-view>
        <foot ></foot>
    
    </div>
    `,
    methods:{
        logged(){
            this.LoggedinVal = localStorage.getItem("loggedin") === '1'
            this.Loggedinadmin = localStorage.getItem("id") == '1'

        }
    },
    created(){
        this.logged()
    },
    data(){
        return{
        LoggedinVal:'0',
        Loggedinadmin:""
        };
    }
})

app.use(router);
app.mount('#app');