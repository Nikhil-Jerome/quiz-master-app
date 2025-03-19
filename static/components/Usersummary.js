export default {
    template: `
<div class="row border">
     <div class="col-6 my-2"   style="min-height:650px">
     <label for="subject" class="mb-2" form-label><h6> Chapter Name </h6></label>
       <select class="form-select"  id="chapter" style="width:50%" v-model="quiz_id" @change="selectopt">
                <div v-for="s in subjectdata">
                    
                    <option :value="s.quiz_id">
                        {{ s.name }}
                    </option>
                </div>
        </select>
        <div style="margin-top:25%;" >
        <canvas id="mychart"></canvas>
        </div>
    </div>
    <div class="col-6 my-2"   style="min-height:650px">
        <canvas id="piechart"></canvas>
    </div>
</div>`,
    data() {
        return {
            subjectdata:"",
            attemptdata:"",
            quiz_id:"",
            userquiz:"",
            chartinst:null
            }
        },
    methods: {
        selectopt(){
            if (this.chartinst){
                this.chartinst.destroy()
            }
            fetch(`/api/charts/subject_wise/get/${this.quiz_id}`,{
                method:'GET',
                headers:{
                    "Content-Type":"application/json",
                    "Authentication-token":localStorage.getItem("auth_token")
                }
            })
            .then(response => response.json())
            .then(data => {this.userquiz = data
                this.createChart()
            })},

        getattemptwise(){
            fetch('/api/charts/quiz_attempt/get',{
                method:'GET',
                headers:{
                    "Content-Type":"application/json",
                    "Authentication-token":localStorage.getItem("auth_token")
                }
            })
            .then(response => response.json())
            .then(data => {this.attemptdata = data
                this.createpieChart()
            })
        },
        getsubjectwise(){
            fetch('/api/quiz/get',{
                method:'GET',
                headers:{
                    "Content-Type":"application/json",
                    "Authentication-token":localStorage.getItem("auth_token")
                }
            })
            .then(response => response.json())
            .then(data => {this.subjectdata = data

            })
        },
        createChart() {
            const ctx1 = document.getElementById('mychart')
  
            this.chartinst = new Chart(ctx1, {
                type: 'line', 
                data: {
                    labels: this.userquiz.map(item => item.date),
                    datasets: [{
                        label: 'Subject wise no. of quizzes available',
                        data: this.userquiz.map(item => item.score),

                    }]
                },
                options: {
                    stepSize: 1,
                    responsive: true,
                    maintainAspectRatio: true
                }
            });
        },
        createpieChart() {
            const ctx2 = document.getElementById('piechart')
  
            new Chart(ctx2, {
                type: 'pie', 
                data: {
                    labels: Object.keys(this.attemptdata),
                    datasets: [{
                        label: 'No. of quizzes attempted per chapter',
                        data: Object.values(this.attemptdata),

                    }]
                },
                options: {
    
                    responsive: true,
                    maintainAspectRatio: true
                }
            });
        }
    },
    mounted() {
        this.getsubjectwise(),
        this.getattemptwise()

    }
}