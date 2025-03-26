export default {
    template: `
<div class="row border">
<div class=" d-flex justify-content-between"  >
<button  @click="csv_report"  class=" my-2 col-4 btn btn-outline-secondary btn-sm">Download Report</button>
                <form class="d-flex col-4 my-2" role="search">
                    <input class="form-control me-2" type="search" placeholder="Search" aria-label="Search" v-model='search'>
                </form>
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
          
            <tr v-for="(u,index) in filtered_scores">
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
        userscores:[],
        search:""
    }
},
computed:{
  filtered_scores(){
    return this.userscores.filter((item)=>{
      return item.subject.toLowerCase().match(this.search.toLowerCase()) ||  item.chapter.toLowerCase().match(this.search.toLowerCase()) ||  item.time.toLowerCase().match(this.search.toLowerCase()) 
    })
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
        .then(data => {this.userscores = data
        })
    }
},
mounted(){
   this.getuserscores()
    
}
}