export default {
    template: `
<div class="row border">
     <div class="col-6 my-2"   style="min-height:650px">
     
        <canvas id="topper"></canvas>
    </div>
    <div class="col-6 my-2"   style="min-height:650px">
    <P>No. of quizzes attempted per chapter</p>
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