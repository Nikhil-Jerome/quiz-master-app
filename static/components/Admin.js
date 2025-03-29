export default {
    template: `
<div class="row " >
    <div class="col-8 my-1"   style="min-height:650px">
            <div v-for="s in fiter_subject" class="card my-2">
                <div class="card-body">
                    <h3 class="text-center">{{s.subject_name}}
                        <button @click="DisplaySubUpd(s.subject_id)"
                            class="btn btn-outline-warning btn-sm ">Edit</button> <button
                            class="btn btn-outline-danger btn-sm" @click="DeleteSub(s.subject_id)">Delete</button>
                    </h3>
                    <table class="table"  style="table-layout:fixed">
                        <thead >
                            <tr  v-if="s.chapter">
                                <th >Chapter Name</th>
                                <th>Description</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-for="c in s.chapter">
                                <td>{{ c.chapter_name }}</td>
                                <td>{{ c.chapter_description }}</td>
                                <td><button @click="DisplayChapUpd(c.chapter_id)"
                                        class="btn btn-warning btn-sm">Edit</button> <button
                                        @click="DeleteChap(c.chapter_id)" class="btn btn-danger btn-sm">Delete</button>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                    <div class="text-center">
                        <button class="btn btn-success btn-sm" @click="DisplayChapAdd(s.subject_id)"> +Chapter</button>
                    </div>
                </div>
            </div>

    </div>
    <div class="col-4 " style="min-height:650px">
            <div   >
                <form class="d-flex my-2" role="search">
                    <input class="form-control " type="search" placeholder="Search" aria-label="Search" v-model='search'>
                </form>
    </div>
        <div class="card my-2">
            <h5 class="card-title text-center my-2">Add Subject</h5>
            <div class="mb-2 mx-2 my-1">
                <label for="name" class="form-label">
                    <h6>Subject Name</h6>
                </label>
                <input type="text" class="form-control" id="name" v-model="formdata.name">
            </div>
            <div class="mb-2 mx-2 my-1">
                <label for="description" class="form-label">
                    <h6>Subject Description</h6>
                </label>
                <input type="text" class="form-control" id="description" v-model="formdata.description">
            </div>
            <div class="mb-2 text-center">
                <button @click="CreateSubject" class="btn btn-primary">Save</button>
            </div>
        </div>
        <div class="card my-2" v-if="subid">
            <h5 class="card-title text-center my-2">Update Subject</h5>
            <div class="mb-2 mx-2 my-1">
                <label for="name" class="form-label">
                    <h6>Subject Name</h6>
                </label>
                <input type="text" class="form-control" id="Subject name" v-model="formdatasubject.name">
            </div>
            <div class="mb-2 mx-2 my-1">
                <label for="description" class="form-label">
                    <h6>Subject Description</h6>
                </label>
                <input type="text" class="form-control" id="Subject description" v-model="formdatasubject.description">
            </div>
            <div class="mb-2 text-center">
                <button class="btn btn-outline-warning" @click="UpdateSubject">Update</button>
            </div>
        </div>
        <div v-if ="msg" >
        <p :class='bgcolor'>{{msg}}</p>
        </div>
        <div class="card my-2" v-if="chapid">
            <h5 class="card-title text-center my-2">Update Chapter</h5>
            <div class="mb-2 mx-2 my-1">
                <label for="name" class="form-label">
                    <h6>Chapter Name</h6>
                </label>
                <input type="text" class="form-control" id="Chapter name" v-model="formdatachapter.name">
            </div>
            <div class="mb-2 mx-2 my-1">
                <label for="description" class="form-label">
                    <h6>Chapter Description</h6>
                </label>
                <input type="text" class="form-control" id="Chapter description" v-model="formdatachapter.description">
            </div>
            <div class="mb-2 text-center">
                <button class="btn btn-outline-warning" @click="UpdateChapter">Update</button>
            </div>
        </div>
        <div class="card my-2" v-if="chapaddid">
            <h5 class="card-title text-center my-2">Add Chapter</h5>
            <div class="mb-2 mx-2 my-1">
                <label for="name" class="form-label">
                    <h6>Chapter Name</h6>
                </label>
                <input type="text" class="form-control" id="Chapter name" v-model="formdatachapter.name">
            </div>
            <div class="mb-2 mx-2 my-1">
                <label for="description" class="form-label">
                    <h6>Chapter Description</h6>
                </label>
                <input type="text" class="form-control" id="Chapter description" v-model="formdatachapter.description">
            </div>
            <div class="mb-2 text-center">
                <button class="btn btn-outline-success" @click="AddChapter">Save</button>
            </div>
        </div>

        
    </div>
</div>
`,
data(){
    return{
        msg:"",
        search:"",
        subject:[],
        userdata:"",
        subid:"",
        chapid:"",
        chapaddid:"",
        c:[],
        formdata:{
            name:"",
            description:""
        },
        formdatasubject:{
            name:"",
            description:""
        },
        formdatachapter:{
            name:"",
            description:""
        }
    }
},

computed:{
    bgcolor(){
        if(this.status==200 || this.status ==201){
            return 'text-success'
        }
        else{
            return 'text-danger'
        }
    },
    fiter_subject(){
        if (this.search=="") {
            return this.subject;
          }
          return this.subject.map((item) => ({
            ...item,
            chapter: item.chapter.filter((chap) =>
              chap.chapter_name.toLowerCase().includes(this.search.toLowerCase()) || item.subject_name.toLowerCase().match(this.search.toLowerCase())
            )
          }))
          .filter((item) => item.chapter.length>0)
      }
        }

        
,
methods:{
    AddChapter(){
        fetch(`/api/subject/${this.chapaddid}/create_chapter`,{
            method:'POST',
            headers:{
                "Content-Type":"application/json",
                "Authentication-token":localStorage.getItem("auth_token")
            },
            body: JSON.stringify(this.formdatachapter)
        })
        .then(response => {this.status = response.status
           return response.json()})
        .then(data => {
            this.msg=data.message
            this.GetSubjects()
            this.chapaddid=""
            this.formdatachapter.name=""
            this.formdatachapter.description=""

        })
    },
    DeleteChap(id){
        fetch(`/api/chapter/delete/${id}`,{
            method:'DELETE',
            headers:{
                "Content-Type":"application/json",
                "Authentication-token":localStorage.getItem("auth_token")
            }
        })
        .then(response => response.json())
        .then(data => this.GetSubjects())
    },
    DeleteSub(id){
        fetch(`/api/subject/delete/${id}`,{
            method:'DELETE',
            headers:{
                "Content-Type":"application/json",
                "Authentication-token":localStorage.getItem("auth_token")
            }
        })
        .then(response => response.json())
        .then(data => this.GetSubjects())
    },
    DisplaySubUpd(id){
        this.msg=""
        this.subid=id
        this.chapid=""
        this.chapaddid=""
    },
    DisplayChapUpd(id){
        this.msg=""
        this.chapid=id
        this.subid=""
        this.chapaddid=""
    },
    DisplayChapAdd(id){
        this.msg=""
        this.chapaddid=id
        this.subid=""
        this.chapid=""
    },
    UpdateSubject(){
        fetch(`/api/subject/update/${this.subid}`,{
            method:'POST',
            headers:{
                "Content-Type":"application/json",
                "Authentication-token":localStorage.getItem("auth_token")
            },
            body: JSON.stringify(this.formdatasubject)
        })
        .then(response => {this.status = response.status
           return response.json()})
        .then(data => {
            this.msg=data.message
                this.GetSubjects()
               this.subid=""
               this.formdatasubject.name=""
               this.formdatasubject.description=""
        })
     

        
    },
    UpdateChapter(){
        fetch(`/api/chapter/update/${this.chapid}`,{
            method:'POST',
            headers:{
                "Content-Type":"application/json",
                "Authentication-token":localStorage.getItem("auth_token")
            },
            body: JSON.stringify(this.formdatachapter)
        })
        .then(response => { this.status = response.status
            return response.json()})
        .then(data => {
            this.msg=data.message
            this.GetSubjects()
               this.chapid=""
               this.formdatachapter.name=""
               this.formdatachapter.description=""
        })
     

        
    },
    CreateSubject(){
        fetch('/api/subject/create',{
            method:'POST',
            headers:{
                "Content-Type":"application/json",
                "Authentication-token":localStorage.getItem("auth_token")
            },
            body: JSON.stringify(this.formdata)
        })
        .then(response => {this.status = response.status
            return response.json()})
        .then(data =>{  this.msg=data.message
            this.GetSubjects()})
    },
    GetUser(){
        fetch('/api/home',{
            method:'GET',
            headers:{
                "Content-Type":"application/json",
                "Authentication-token":localStorage.getItem("auth_token")
            }
        })
        .then(response => response.json())
        .then(data => this.userdata = data)
    },
    GetSubjects(){
        fetch('/api/subject_all/get',{
            method:'GET',
            headers:{
                "Content-Type":"application/json",
                "Authentication-token":localStorage.getItem("auth_token")
            }
        })
        .then(response => response.json())
        .then(data => {this.subject = data

        })
    }

},
mounted(){
   this.GetUser(),
   this.GetSubjects()

    
}
}