export default {
    template: `
<div class="row ">
<div class="my-2"  >
<button @click="csv_report" class=" col-12 btn btn-outline-secondary btn-sm">Download Report</button>
</div>
     <div class="col-6 my-2"   style="min-height:650px">
     
        <canvas id="topper"></canvas>
    </div>
    <div class="col-6 my-2"   style="min-height:650px">
    No. of quizzes attempted per chapter
        <canvas id="piechart"></canvas>
    </div>
</div>`,
    data() {
        return {
            topper:"",
            subjectattempt:""
         }
        },
    methods: {
        csv_report(){
            fetch('/api/admin_export',{
              method:'GET',
              headers:{
                  "Content-Type":"application/json",
                  "Authentication-token":localStorage.getItem("auth_token")
              }
          })
          .then(response => response.json())
          .then(data => {
            let admin_csv = setInterval(() =>{
              fetch(`/api/csv_results/${data.id}`)
              .then (response=>{
                if (response.ok){
                  window.location.href=`/api/csv_results/${data.id}`
                  clearInterval(admin_csv)
                }
                else{
                  console.log("not ready")
                }
              })
            },2000)
           })
          },
        getttopper(){
            fetch('/api/charts/admin_chart_topper/get',{
                method:'GET',
                headers:{
                    "Content-Type":"application/json",
                    "Authentication-token":localStorage.getItem("auth_token")
                }
            })
            .then(response => response.json())
            .then(data => {this.topper = data
                this.createchart()
            })
        },
        getsubjectattempt(){
            fetch('/api/charts/all_user_quiz_attempt/get',{
                method:'GET',
                headers:{
                    "Content-Type":"application/json",
                    "Authentication-token":localStorage.getItem("auth_token")
                }
            })
            .then(response => response.json())
            .then(data => {this.subjectattempt = data
                this.createpieChart()
            })
        },
        createpieChart() {
            const ctx = document.getElementById('piechart')
  
            new Chart(ctx, {
                type: 'pie', 
                data: {
                    labels: Object.keys(this.subjectattempt),
                    datasets: [{
                        label: 'No. of quizzes attempted per chapter',
                        data: Object.values(this.subjectattempt),

                    }]
                },
                options: {
    
                    responsive: true,
                    maintainAspectRatio: true
                }
            });
        },
        createchart() {
            const ctx = document.getElementById('topper')
  
            new Chart(ctx, {
                type: 'bar', 
                data: {
                    labels: this.topper.map(item => item.chapter.concat(' topscorer: ').concat(item.user)),
                    datasets: [{
                        label: 'Top Scorer per chapter',
                        data: this.topper.map(item => item.score),

                    }]
                },
                options: {
                    stepSize: 1,
                    responsive: true,
                    maintainAspectRatio: false,
                    

                }
            });
        }
    },
    mounted() {
        this.getttopper(),
        this.getsubjectattempt()

    }
}