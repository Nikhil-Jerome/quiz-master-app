export default {
    template: `
<div class="row border">
    <div class col="col" style="height: 730px;">
        <div class="border mx-auto mt-5" style="height:550px; width:300px;">
        <div>
    <h2 class="text-centere mx-2">Registration Form</h2>
    <p class='text-danger'>{{message}}</p>
    <div class="mb-3 mx-2">
        <label for="email" class="form-label">Email address</label>
        <input type="email" class="form-control" id="email" aria-describedby="emailHelp"  v-model="formData.email">
    </div>
    <div class="mb-3 mx-2">
        <label for="password" class="form-label">Password</label>
        <input type="password" class="form-control" id="password"  v-model="formData.password">
    </div>
    <div class="mb-3 mx-2">
        <label for="name" class="form-label">Full Name</label>
        <input type="text" class="form-control" id="name"  v-model="formData.name">
    </div>
    <div class="mb-3 mx-2">
        <label for="qualification" class="form-label">Qualification</label>
        <select class="form-select"  id="qualification" v-model="formData.qualification">
                <option>10th Pass</option>
                <option>12th Pass</option>
                <option>Diploma</option>
                <option>Undergraduate</option>
                <option>Postgraduate</option>
                <option>Doctorate</option>
        </select>
    </div>
    <div class="mb-3 mx-2">
        <label for="dob" class="form-label">Date of Birth</label>
        <input type="date" class="form-control" id="dob"  v-model="formData.dob">
    </div>

    <div>
        <button class="btn btn-primary mx-2" @click="registeruser">Sign Up</button>
    </div>
</div>
        </div>
    </div>
</div>`,
    data() {
        return {
            message :"",
            formData: {
                email: "",
                password: "",
                name:"",
                qualification:"",
                dob:""
            }
        }
    },
    methods: {
        registeruser() {
            if (!this.formData.name || !this.formData.password  || !this.formData.email) {
                alert("All fields are required!");
                return;
            }
            fetch('/api/register',{
                method:'POST',
                headers:{
                    "Content-Type":"application/json"
                },
                body: JSON.stringify(this.formData)
            })
            .then(response => response.json().then(data=> ({status:response.status,data:data})))
            .then(({status,data})=>{
                if(status === 201){
                    alert("user registered successfully")
                    this.$router.push('/login')
                } else if(status===400){
                    this.message=data.message
                }
            })
                
        }
    }
}