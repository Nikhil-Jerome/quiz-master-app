export default {
    template: `

<div v-if="!LoggedinVal" class="row border">

    <div class="col-10  my-1 fs-3">
        Quizz App
    </div>
    <div class="col-2 ">
        <router-link style="margin-right: 10px;" class="btn btn-primary my-2 " to="/login">Login</router-link>
        <router-link class="btn btn-warning my-2" to="/Register">Register</router-link>
    </div>

</div>
<div v-if="LoggedinVal && Loggedinadmin" class="row">

    <nav class="navbar navbar-expand-lg bg-body-tertiary">

                <ul class="navbar-nav me-auto mb-2 mb-lg-0">
                    <li class="nav-item">
                        <router-link class="nav-link" to="/admin">Home</router-link>
                    </li>
                    <li class="nav-item">
                        <router-link class="nav-link " to="/quiz">Quiz</router-link>
                    </li>
                    <li class="nav-item">
                        <router-link class="nav-link " to="/summary">Summary</router-link>
                    </li>
                    <li class="nav-item">
                        <a  class="nav-link " href="javascript:void(0)" @click="logoutuser">Logout</a>
                    </li>
            
                </ul>
                <form class="d-flex" role="search">
                    <input class="form-control me-2" type="search" placeholder="Search" aria-label="Search">
                </form>
                <div>
                Welcome Admin
                </div>

    </nav>
</div>
<div v-if="LoggedinVal && !Loggedinadmin" class="row">

    <nav class="navbar navbar-expand-lg bg-body-tertiary">

                <ul class="navbar-nav me-auto mb-2 mb-lg-0">
                    <li class="nav-item">
                        <router-link class="nav-link" to="/dashboard">Home</router-link>
                    </li>
                    <li class="nav-item">
                        <router-link class="nav-link " to="/scores">Scores</router-link>
                    </li>
                    <li class="nav-item">
                        <router-link class="nav-link " to="/usersummary">Summary</router-link>
                    </li>
                    <li class="nav-item">
                        <a  class="nav-link " href="javascript:void(0)" @click="logoutuser">Logout</a>
                    </li>
            
                </ul>
                <form class="d-flex" role="search">
                    <input class="form-control me-2" type="search" placeholder="Search" aria-label="Search">
                </form>
        

    </nav>
</div>
    `,
    data(){
        return{
            user:""
        }
    },
    props:['LoggedinVal','Loggedinadmin'],
    emits: ["logout"],
    methods:{
        logoutuser(){
            localStorage.removeItem("auth_token")
            localStorage.setItem("loggedin",0)
            localStorage.removeItem("id")
            this.$emit('logout')
            this.$router.push('/login')
        }
    }
}