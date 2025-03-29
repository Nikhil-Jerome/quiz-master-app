export default {
    template: `
<div class="row ">
    <div class col="col" style="height: 670px;" >
        <div class=" mx-auto mt-5  bg-light" style="height:400px; width:300px;" >
            <div>
    <h2 class="text-centere mx-2">Login Form</h2>
    <p class="text-danger mx-2">{{message}}</p>
    <div class="mb-3 mx-2">
        <label for="email" class="form-label">Email address</label>
        <input type="email" class="form-control" id="email" aria-describedby="emailHelp" v-model="formData.email">
    </div>
    <div class="mb-3 mx-2">
        <label for="password" class="form-label">Password</label>
        <input type="password" class="form-control" id="password" v-model="formData.password">
    </div>
    <div>
        <button class="btn btn-primary mx-2" @click="loginuser">Login</button>
    </div>
            </div>
        </div>
    </div>
</div>`,
    data() {
        return {
            message:"",
            formData: {
                email: "",
                password: ""
            }
        }
    },
    methods: {
        loginuser() {
            fetch('/api/login',{
                method:'POST',
                headers:{
                    "Content-Type":"application/json"
                },
                body: JSON.stringify(this.formData)
            })
            .then(response => response.json().then(data=> ({status:response.status,data:data})))
            .then(({status,data})=>{
            if(status === 201){
                alert("user logged in successfully")
                localStorage.setItem("loggedin",1)
                localStorage.setItem("auth_token",data["Authentication-token"])
                localStorage.setItem("name",data["username"])
                localStorage.setItem("id",data["id"])
                if(data.id===1){
                    this.$emit('logok')
                    this.$router.push('/admin') 
                }
                else {
                    this.$emit('logok')    
                    this.$router.push('/dashboard')
                }
            }else{
                this.message=data.message
            }
        })
        }
    }
}