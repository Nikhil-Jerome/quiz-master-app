export default {
    template: `
    <div class="row ">
    <div class="col-8 my-1" style="min-height:650px">
    <div v-for="q in fiter_question" class="card my-1">

                <div class="card-body">
                    <h3 class="text-center">Quiz ({{q.title}})
                        <button 
                            class="btn btn-outline-warning btn-sm " @click="DisUpdateQuiz(q.quiz_id,q.title,q.quiz_date,q.end_date,q.quiz_time)">Edit</button> <button
                            class="btn btn-outline-danger btn-sm"  @click="DeleteQuiz(q.quiz_id)">Delete</button>
                    </h3>
                    <table class="table" style="table-layout:fixed">
                        <thead>
                            <tr v-if="q.questions">
                                <th>Index     </th>
                                <th>Question Title</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-for="(c,index) in q.questions">
                                <td>{{ index+1 }}  </td>
                                <td>{{ c.questiontitle }}</td>
                                <td><button
                                        class="btn btn-warning btn-sm" @click="DisplayQuesUpd(c.question_id)">Edit</button> <button
                                       class="btn btn-danger btn-sm" @click="DeleteQuestion(c.question_id)">Delete</button>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                    <div class="text-center">
                        <button class="btn btn-success btn-sm" @click="DisplayQuesAdd(q.quiz_id,q.title)">+Question</button>
                    </div>
                </div>
            </div>
       
    </div>
    <div class="col-4 " style="min-height:650px">
    <div>
                <form class="d-flex my-2" role="search">
                    <input class="form-control " type="search" placeholder="Search" aria-label="Search" v-model='search'>
                </form>
    </div>
        <div class="card my-2" v-if="formdataquestion.quizid==='' &&  formdataupdatequestion.questionid===''" >
            <h5 class="card-title text-center mt-2">New Quiz</h5>
            <div v-if ="msg" >
                <p :class='bgcolor'>{{msg}}</p>
            </div>
            <div class="mb-2 mx-2 my-1">
                <label for="subject" class="mb-2" form-label><h6> Chapter Name </h6></label>
                <select class="form-select"  id="chapter" v-model="formdata.id">
                <div v-for="s in subject">
                    
                    <option v-for="c in s.chapter"  :key="c.chapter_id" :value="c.chapter_id">
                        {{ c.chapter_name }}
                    </option>
                </div>
                </select>
            </div>
            <div class="mb-2 mx-2 my-1">
                <label for="date" class="form-label">
                    <h6>Quiz Start Date</h6>
                </label>
                <input type="datetime-local" class="form-control" id="date" v-model="formdata.date">
            </div>
            <div class="mb-2 mx-2 my-1">
                <label for="date" class="form-label">
                    <h6>Quiz End Date</h6>
                </label>
                <input type="datetime-local" class="form-control" id="date" v-model="formdata.enddate">
            </div>
            <div class="mb-2 mx-2 my-1">
                <label for="time" class="form-label">
                    <h6>Duration</h6>
                </label>
                <input type="time" class="form-control" id="time" v-model="formdata.time">
            </div>
            <div class="mb-2 text-center">
                <button @click="newquiz" class="btn btn-primary">Save</button>
            </div>
        </div>


        <div v-if="formdataquiz.quizid" class="card my-2">
            <h5 class="card-title text-center mt-2">Update Quiz</h5>
           <div class="mb-2 mx-2 my-1">
                <label for="name" class="form-label">
                    <h6>Chapter Name</h6>
                </label>
                <input type="text" class="form-control" disabled id="name" v-model="formdataquiz.name">
            </div>
            <div class="mb-2 mx-2 my-1">
                <label for="date" class="form-label">
                    <h6>Quiz Start Date</h6>
                </label>
                <input type="datetime-local" class="form-control" id="date" v-model="formdataquiz.date">
            </div>
            <div class="mb-2 mx-2 my-1">
                <label for="date" class="form-label">
                    <h6>Quiz End Date</h6>
                </label>
                <input type="datetime-local" class="form-control" id="date" v-model="formdataquiz.enddate">
            </div>
            <div class="mb-2 mx-2 my-1">
                <label for="time" class="form-label">
                    <h6>Duration</h6>
                </label>
                <input type="time" class="form-control" id="time" v-model="formdataquiz.time">
            </div>
            <div class="mb-2 text-center">
                <button @click="UpdateQuiz" class="btn btn-outline-warning">Update</button>
            </div>
        </div>
        
        <div v-if="formdataquestion.quizid" class="card my-2">
            <h5 class="card-title text-center mt-2">New Question</h5>
           <div class="mb-2 mx-2 ">
                <label for="name" class="form-label">
                    <h6>Chapter Quiz</h6>
                </label>
                <input type="text" class="form-control" disabled id="name" v-model="formdataquestion.name">
            </div>
            <div class="mb-2 mx-2 ">
                <label for="questiontitle" class="form-label">
                    <h6>Question Title</h6>
                </label>
                <input type="text" class="form-control"  id="questiontitle" v-model="formdataquestion.questiontitle">
            </div>
           <div class="mb-2 mx-2 ">
                <label for="questionstatement" class="form-label">
                    <h6>Question Statement</h6>
                </label>
                <textarea class="form-control"  id="questionstatement" v-model="formdataquestion.questionstatement"></textarea>
            </div>

            <div class="mb-2 mx-2 ">
                <label for="option1" class="form-label">
                    <h6>Option 1</h6>
                </label>
                <input type="text" class="form-control"  id="option1" v-model="formdataquestion.option1">
            </div>

            <div class="mb-2 mx-2 ">
                <label for="option2" class="form-label">
                    <h6>Option 2</h6>
                </label>
                <input type="text" class="form-control"  id="option2" v-model="formdataquestion.option2">
            </div>

            <div class="mb-2 mx-2">
                <label for="option3" class="form-label">
                    <h6>Option 3</h6>
                </label>
                <input type="text" class="form-control"  id="option3" v-model="formdataquestion.option3">
            </div>

            <div class="mb-2 mx-2">
                <label for="option4" class="form-label">
                    <h6>Option 4</h6>
                </label>
                <input type="text" class="form-control"  id="option4" v-model="formdataquestion.option4">
            </div>

            <div class="mb-2 mx-2 ">
                <label for="correctoption" class="form-label">
                    <h6>Correct Option</h6>
                </label>
                <select class="form-select"  id="correctoption" v-model="formdataquestion.correctoption">
                <option>1</option>
                <option>2</option>
                <option>3</option>
                <option>4</option>
                </select>
              
            </div>

            <div class="mb-2 text-center">
                <button @click="AddQuestion" style="margin-right: 100px;" class="btn btn-outline-success ">Save and Next</button>
                <button @click="CloseAddQuestion" class="btn btn-outline-info">Close</button>
            </div>
        </div>

        <div v-if="formdataupdatequestion.questionid" class="card my-2">
            <h5 class="card-title text-center mt-2">Update Question</h5>
            <div class="mb-2 mx-2 ">
                <label for="questiontitle" class="form-label">
                    <h6>Question Title</h6>
                </label>
                <input type="text" class="form-control"  id="questiontitle" v-model="formdataupdatequestion.questiontitle">
            </div>
           <div class="mb-2 mx-2 ">
                <label for="questionstatement" class="form-label">
                    <h6>Question Statement</h6>
                </label>
                <textarea class="form-control"  id="questionstatement" v-model="formdataupdatequestion.questionstatement"></textarea>
            </div>

            <div class="mb-2 mx-2 ">
                <label for="option1" class="form-label">
                    <h6>Option 1</h6>
                </label>
                <input type="text" class="form-control"  id="option1" v-model="formdataupdatequestion.option1">
            </div>

            <div class="mb-2 mx-2 ">
                <label for="option2" class="form-label">
                    <h6>Option 2</h6>
                </label>
                <input type="text" class="form-control"  id="option2" v-model="formdataupdatequestion.option2">
            </div>

            <div class="mb-2 mx-2">
                <label for="option3" class="form-label">
                    <h6>Option 3</h6>
                </label>
                <input type="text" class="form-control"  id="option3" v-model="formdataupdatequestion.option3">
            </div>

            <div class="mb-2 mx-2">
                <label for="option4" class="form-label">
                    <h6>Option 4</h6>
                </label>
                <input type="text" class="form-control"  id="option4" v-model="formdataupdatequestion.option4">
            </div>

            <div class="mb-2 mx-2 ">
                <label for="correctoption" class="form-label">
                    <h6>Correct Option</h6>
                </label>
                <select class="form-select"  id="correctoption" v-model="formdataupdatequestion.correctoption">
                <option>1</option>
                <option>2</option>
                <option>3</option>
                <option>4</option>
                </select>
              
            </div>

            <div class="mb-2 text-center">
                <button  @click="UpdateQuestion" class="btn btn-outline-warning ">Update</button>
           
            </div>
        </div>


    </div>
</div>
`,
data(){
    return{
        status:"",
        search:"",
        msg:"",
        question:[],
        subject:"",
        userdata:"",
        c:"",
        formdata:{
            id:"",
            date:"",
            enddate:"",
            time:""
        },
        formdataquiz:{
            name:"",
            quizid:"",
            date:"",
            enddate:"",
            time:""
        },
        formdataquestion:{
            name:"",
            quizid:"",
            questiontitle:"",
            questionstatement:"",
            option1:"",
            option2:"",
            option3:"",
            option4:"",
            correctoption:""
        },
        formdataupdatequestion:{
            questionid:"",
            questiontitle:"",
            questionstatement:"",
            option1:"",
            option2:"",
            option3:"",
            option4:"",
            correctoption:""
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
    fiter_question(){
        if (this.search=="") {
            return this.question;
          }
          return this.question.map((item) => ({
            ...item,
            questions: item.questions.filter((ques) =>
              ques.questiontitle.toLowerCase().includes(this.search.toLowerCase()) || item.title.toLowerCase().match(this.search.toLowerCase())
            )
          }))
          .filter((item) => item.questions.length>0)
      }
},
methods:{
    UpdateQuestion(){
        fetch(`/api/question/update`,{
            method:'POST',
            headers:{
                "Content-Type":"application/json",
                "Authentication-token":localStorage.getItem("auth_token")
            },
            body: JSON.stringify(this.formdataupdatequestion)
        })
        .then(response => response.json())
        .then(data =>{alert(data.message)
        this.Getquizquestions()
        this.formdataupdatequestion.questionid="",
        this.formdataupdatequestion.questiontitle="",
        this.formdataupdatequestion.questionstatement="",
        this.formdataupdatequestion.option1="",
        this.formdataupdatequestion.option2="",
        this.formdataupdatequestion.option3="",
        this.formdataupdatequestion.option4="",
        this.formdataupdatequestion.correctoption=""})

    },
    DisplayQuesUpd(id){
        fetch(`/api/question/get/${id}`,{
            method:'GET',
            headers:{
                "Content-Type":"application/json",
                "Authentication-token":localStorage.getItem("auth_token")
            }
        })
        .then(response => response.json())
        .then(data => {
            this.formdataupdatequestion = data

})
    },
    DeleteQuestion(id){
        fetch(`/api/question/delete/${id}`,{
            method:'DELETE',
            headers:{
                "Content-Type":"application/json",
                "Authentication-token":localStorage.getItem("auth_token")
            }
        })
        .then(response => response.json())
        .then(data => this.Getquizquestions())
    },
    CloseAddQuestion(){
        this.formdataquestion.name=""
        this.formdataquestion.quizid=""
    },
    AddQuestion(){
        fetch('/api/chapter/create_question',{
            method:'POST',
            headers:{
                "Content-Type":"application/json",
                "Authentication-token":localStorage.getItem("auth_token")
            },
            body: JSON.stringify(this.formdataquestion)
        })
        .then(response => response.json())
        .then(data => {
            this.Getquizquestions()
            this.formdataquestion.questiontitle="",
            this.formdataquestion.questionstatement="",
            this.formdataquestion.option1="",
            this.formdataquestion.option2="",
            this.formdataquestion.option3="",
            this.formdataquestion.option4="",
            this.formdataquestion.correctoption=""}
        )
    },
    DisplayQuesAdd(id,name){
        this.formdataquestion.name=name
        this.formdataquestion.quizid=id
    },
    DeleteQuiz(id){
        fetch(`/api/quiz/delete/${id}`,{
            method:'DELETE',
            headers:{
                "Content-Type":"application/json",
                "Authentication-token":localStorage.getItem("auth_token")
            }
        })
        .then(response => response.json())
        .then(data => this.Getquizquestions())
    },
    DisUpdateQuiz(id,name,start,end,time){
        this.formdataquiz.quizid=id
        this.formdataquiz.name=name
        this.formdataquiz.date=start
        this.formdataquiz.enddate=end
        this.formdataquiz.time=time
        console.log(this.formdataquiz)
        
    },
    UpdateQuiz(){
        fetch(`/api/updatequiz/${this.formdataquiz.quizid}`,{
            method:'POST',
            headers:{
                "Content-Type":"application/json",
                "Authentication-token":localStorage.getItem("auth_token")
            },
            body: JSON.stringify(this.formdataquiz)
        })
        .then(response => response.json())
        .then(data => {
            this.Getquizquestions()
            this.formdataquiz.name=""
            this.formdataquiz.quizid=""
            this.formdataquiz.date=""
            this.formdataquiz.time=""
            alert("quiz updated successfully")}
        )
    },
    newquiz(){
        fetch('/api/chapter/create_quiz',{
            method:'POST',
            headers:{
                "Content-Type":"application/json",
                "Authentication-token":localStorage.getItem("auth_token")
            },
            body: JSON.stringify(this.formdata)
        })
        .then(response => {this.status=response.status
            return response.json()})
        .then(data => { this.msg=data.message
            this.Getquizquestions()
            this.formdata.date=""
            this.formdata.time=""
            this.formdata.enddate=""}
        )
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
    Getquizquestions(){
        fetch('/api/quiz_questions/get',{
            method:'GET',
            headers:{
                "Content-Type":"application/json",
                "Authentication-token":localStorage.getItem("auth_token")
            }
        })
        .then(response => response.json())
        .then(data => {
            this.question = data})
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
        .then(data => {this.subject = data})
    }

},
mounted(){
   this.GetUser(),
    this.GetSubjects(),
    this.Getquizquestions()
    
}
}