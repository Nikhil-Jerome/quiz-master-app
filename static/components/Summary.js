export default {
    template: `
<div class="row border">
    <div class col="col" style="height: 650px;">
        <div class="border mx-auto mt-5" style="height:400px; width:300px;">
            {{user}}
        </div>
    </div>
</div>
    `,
    data(){
        return{
            user:""
        }
    },
    methods:{
        GetUsers(){
            fetch(`api/users/get`,{
                method:'GET',
                headers:{
                    "Content-Type":"application/json",
                    "Authentication-token":localStorage.getItem("auth_token")
                }
            })
            .then(response => response.json())
            .then(data => {this.user=data})
    
        }
    },
    mounted(){
        this.GetUsers()
     
         
     }
}