export default {
    template: `
<div class col="col" v-if='status' style="height: 630px;">
<div class="  mt-5"  style=" display: flex; justify-content: space-between;">
Q.no {{currentquestion.question_no}}/{{quiz.question_count}} 
<div style=" display: flex; justify-content: space-between;">
Timer: {{ hour }}h {{ min }}m {{ sec }}s
</div>   

</div>  
<div class=" mx-auto mt-5" style=" height:100px; width:600px;">
<legend>{{currentquestion.question_statement}}</legend>
</div>  
<div class=" mx-auto " style="height:300px; width:300px;">
    <fieldset>

        
        <div class="mb-2 mx-4 my-3" :style="color('1')" >
            <input type="radio" @click="updclick" class="form-check-input" id="option1" name="radio" value="1" :disabled="choice !== ''" v-model="choice"/>
            <label for="option1" class="mx-2" > {{currentquestion.option1}}</label>
        </div>

        <div class="mb-2 mx-4 my-3" :style="color('2')" >
            <input type="radio" @click="updclick" class="form-check-input" id="option2" name="radio" value="2" :disabled="choice !== ''" v-model="choice" />
            <label for="option2" class="mx-2">{{currentquestion.option2}}</label>
        </div>

        <div class="mb-2 mx-4 my-3" :style="color('3')">
            <input type="radio" @click="updclick" class="form-check-input" id="option3" name="radio" value="3" :disabled="choice !== ''" v-model="choice" />
            <label for="option3" class="mx-2">{{currentquestion.option3}}</label>
        </div>

        <div class="mb-2 mx-4 my-3" :style="color('4')">
            <input type="radio" @click="updclick" class="form-check-input" id="option4" name="radio" value="4" :disabled="choice !== ''" v-model="choice"/>
            <label for="option4" class="mx-2" >{{currentquestion.option4}}</label>
        </div>
    </fieldset>
        <div class="mb-2  my-3">
                <button v-if="quiz.question_count!=value+1" @click='nextquestion' style="margin-right: 20px;" class="btn btn-outline-success ">Save and Next</button>
                <button style="margin-right: 20px;" @click='submittemp' class="btn btn-outline-info">Submit</button>
        </div>
        </div>
        <div v-if="displaycount" class="  mt-2 text-center" > 
            <h2> Quiz completed Your score is : {{formdata.score}}/{{quiz.question_count}} </h2>
        </div>
</div>

`,
    data() {
        return {
            currentquestion: "",
            quiz: "",
            value: 0,
            choice: "",
            click:false,
            totaltime:"",
            displaytime:5,
            displaycount:"",
            status:"",
            formdata:{
                score:0,
                quiz_id:this.$route.params.id
            }
        }
    },
    computed:{
        hour(){
          let h = Math.trunc((this.totaltime)  / 3600);
          return h>9?h:'0'+h;
        },
        min(){
          let m = Math.trunc((this.totaltime)  / 60) % 60;
          return m>9?m:'0'+m;
        },
        sec(){
          let s = Math.trunc((this.totaltime)) % 60
          return s>9?s:'0'+s;
        }
      },
    methods: {
        checktimer(q){
            const now = new Date().toISOString()
            const start = new Date(q.quiz_date).toISOString()
            const end = new Date(q.end_date).toISOString()
            if(now < start)
            {
                this.msg="quiz has not started"
                this.status =  false
                console.log(this.status)
            }
            else if(now > end)
            {
                this.msg="quiz has expired"
                this.status =  false
                console.log(this.status)
            }
            else{
                this.status =  true
                console.log(this.status)
            }
            },
        submittemp(){
            this.totaltime = 0
        },
        starttimer() {   
            this.timer = setInterval(() => {
                if (this.totaltime > 0) {
                    this.totaltime--;  
                } else {
                    clearInterval(this.timer);
                    this.submit();  
                }
            }, 1000);
        },
        submit(){
            this.displaycount = 1
            setTimeout(() => {
                this.formdata['score']= this.formdata['score'].toString()
                fetch('/api/add_user_scores',{
                    method:'POST',
                    headers:{
                        "Content-Type":"application/json",
                        "Authentication-token":localStorage.getItem("auth_token")
                    },
                    body: JSON.stringify(this.formdata)
                    })
                    .then(response =>response.json())
                    .then(data => this.$router.push('/dashboard'))
            }, 3000);

 
                
        },

        color(option) {
            
            if (option == this.currentquestion.correct_option && this.choice !== '' ) {
                return {
                    'background-color': 'green'
                }
            }
            if (option != this.currentquestion.correct_option && this.choice == option ) {
                return {
                    'background-color': 'red'
                }
            }


            if (this.choice == this.currentquestion.correct_option && this.click) {
                this.click=false
                this.formdata['score']= this.formdata['score']+1
                console.log(option,this.currentquestion.correct_option, this.formdata['score'])
            }

        },
        updclick(){
            this.click=true
        },

        getquesquiz() {
            fetch('/api/quiz_questions/get', {
                method: 'GET',
                headers:{
                    "Content-Type":"application/json",
                    "Authentication-token":localStorage.getItem("auth_token")
                }

            })
                .then(response => response.json())
                .then(data => {
                    this.quiz = data
                    this.quiz = this.quiz.find(obj => obj.quiz_id == this.$route.params.id)
                    this.checktimer(this.quiz)
                    this.totaltime = this.quiz.quiz_time.split(":")
                    this.totaltime = (this.totaltime[0]*3600 + this.totaltime[1]*60 + this.totaltime[2]*1)
                    if (this.quiz.question_count > 0) {
                        this.currentquestion = this.quiz['questions'][this.value]
                    }
 
                })
        },
        nextquestion() {
            this.value++
   
            if (this.value < this.quiz.question_count) {
                this.currentquestion = this.quiz['questions'][this.value]
            }

            this.choice = ""
        }
    },
    mounted() {
        this.getquesquiz()
        this.starttimer()
    }

}