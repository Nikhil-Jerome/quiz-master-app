export default {
    template: `
<div class="row border">
<div class=" my-2 "  >
<button  @click="csv_report"  class=" col-12 btn btn-outline-secondary btn-sm">Download Report</button>
</div>
  <div  style="min-height:650px">
    <div class="card my-2">
      <div class="card-body">
        <h3 class="text-center">Quiz Scores</h3>
        <table class="table" style="table-layout:fixed">
          <thead>
            <tr>
              <th>ID </th>
              <th>Subject Name </th>
              <th>Chapter Name </th>
              <th>No. of questions</th>
              <th>Date</th>
              <th>Score</th>
            </tr>
          </thead>
          <tbody>
          
            <tr v-for="(u,index) in userscores">
              <td>{{ index+1 }}</td>
              <td>{{ u.subject }}</td>
              <td>{{ u.chapter }}</td>
              <td>{{ u.count }}</td>
              <td>{{ u.time }}</td>
              <td>{{ u.score }}/{{ u.count }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</div>
`,
data(){
    return{
        userscores:""
    }
},
methods:{
  csv_report(){
    fetch('/api/user_export',{
      method:'GET',
      headers:{
          "Content-Type":"application/json",
          "Authentication-token":localStorage.getItem("auth_token")
      }
  })
  .then(response => response.json())
  .then(data => {
    window.location.href=`/api/user_csv_report/${data.id}`})
  },
 
    getuserscores(){
        fetch('/api/users_scores/get',{
            method:'GET',
            headers:{
                "Content-Type":"application/json",
                "Authentication-token":localStorage.getItem("auth_token")
            }
        })
        .then(response => response.json())
        .then(data => {this.userscores = data})
    }
},
mounted(){
   this.getuserscores()
    
}
}