export default {
    template: `
<div class="row border">
    <div :class="col_value" style="min-height:650px">
        <div class="card my-2">
            <div class="card-body">
                <h3 class="text-center">Upcomming Quizzes</h3>
                <table class="table" style="table-layout:fixed">
                    <thead>
                        <tr v-if="quiz.length>0">
                            <th>ID </th>
                            <th>No. of questions</th>
                            <th>Date</th>
                            <th>Duration(hh:mm:ss)</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="(q,index) in quiz">
                            <td>{{ index+1 }}</td>
                            <td>{{ q.question_count }}</td>
                            <td>{{ q.quiz_date }}</td>
                            <td>{{ q.quiz_time }}</td>
                            <td><button  class="btn btn-warning btn-sm" @click="viewquiz(q.quiz_id)">View</button>
                                <router-link :to="{name:'userquiz',params:{id: q.quiz_id}}" v-if="checktimer(q)"  class="btn btn-success btn-sm "  style="margin-left:5px">Start</router-link>
                                <span style="margin-left:4px" v-if="!checktimer(q)">{{msg}} </span>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    </div>
    <div v-if="disquiz" class="col-4 my-2" style="min-height:650px">
        <div class="card my-2">
            <h2 class="text-centere mx-2">View quiz</h2>
            <div class="mb-3 mx-2">
                <label for="id" class="form-label">Quiz ID</label>
                <input type="text" class="form-control" id="id" disabled v-model="disquiz.quiz_id">
            </div>
            <div class="mb-3 mx-2">
                <label for="subject_name" class="form-label">Subject Name</label>
                <input type="text" class="form-control" id="subject_name" disabled v-model="disquiz.subject_name">
            </div>
            <div class="mb-3 mx-2">
                <label for="title" class="form-label">Chapter Name</label>
                <input type="text" class="form-control" id="title" disabled v-model="disquiz.title">
            </div>
            <div class="mb-3 mx-2">
                <label for="question_count" class="form-label">No. of Questions</label>
                <input type="text" class="form-control" disabled id="question_count" v-model="disquiz.question_count">
            </div>
            <div class="mb-3 mx-2">
                <label for="date" class="form-label">Scheduled Date</label>
                <input type="text" class="form-control" disabled id="date" v-model="disquiz.quiz_date">
            </div>
              <div class="mb-3 mx-2">
                <label for="date" class="form-label">End Date</label>
                <input type="text" class="form-control" disabled id="date" v-model="disquiz.end_date">
            </div>
            <div class="mb-3 mx-2">
                <label for="time" class="form-label">Time Duration (hh:mm) </label>
                <input type="time" class="form-control" disabled id="time" v-model="disquiz.quiz_time">
            </div>
        <div class="mb-2 text-center">
            <button @click="CloseAddQuestion" class="btn btn-outline-info">Close</button>
        </div>
        </div>
    </div>
</div>
`,
data(){
    return{
        quiz:"",
        disquiz:"",
        col_value:"col-12 my-2",
        msg:""
    }
},

methods:{
    checktimer(q){
        const now = new Date().toISOString()
        const start = new Date(q.quiz_date).toISOString()
        const end = new Date(q.end_date).toISOString()
        console.log(now , start , end)
        console.log((now < start || now > end))
        if(now < start)
        {
            this.msg="quiz has not started"
            return false
        }
        else if(now > end)
        {
            this.msg="quiz has expired"
            return false
        }
        else{
            return true
        }
        },
    CloseAddQuestion(){
        this.col_value= "col-12 my-2"
        this.disquiz=""
    },
    viewquiz(id){
        this.disquiz = this.quiz.find(obj => obj.quiz_id == id)
        this.col_value= "col-8 my-2"
    },
    Getquiz(){
        fetch('/api/quiz_questions/get',{
            method:'GET',
            headers:{
                "Content-Type":"application/json",
                "Authentication-token":localStorage.getItem("auth_token")
            }
        })
        .then(response => response.json())
        .then(data =>{ this.quiz=data
        })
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
    }

},
mounted(){
   this.GetUser(),
   this.Getquiz()

    
}
}