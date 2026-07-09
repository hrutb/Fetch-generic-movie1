

let movieUrl =`https://movie-server-wpsl.onrender.com/api/movies`


const spinner= document.getElementById('spinner');


const movieForm= document.getElementById('movieForm');
const movieContainer= document.getElementById('movieContainer');

const titleControl= document.getElementById('title');
const imageControl= document.getElementById('image');
const ratingControl= document.getElementById('rating');
const descriptionControl= document.getElementById('description');


const addMovie = document.getElementById('addMovie');
const updateMovie = document.getElementById('updateMovie');


let movieArr= []


function tooltip(){ 
    $(function () {
  $('[data-toggle="tooltip"]').tooltip()
})
}



function snackbar(msg,icon){
     swal.fire({ 
          title:msg,
          icon:icon,
          timer:3000
     })
}



function setRating(rating){ 
           if(rating>=1 && rating<=4){ 
             return 'badge-danger'
           }else if(rating>=5 && rating<=8){ 
               return 'badge-warning'
           }else{ 
             return 'badge-success'
           }
}

function makeApiCall(methodName,url,body=null){ 
         spinner.classList.remove('d-none');
        return fetch(url,{ 
                 method:methodName,
                 body: body ? JSON.stringify(body):null,
                 headers:{
                     'content-type':'application/json',
                      Auth:'Get token from'
                 }
        })
        .then(res => res.json());
}


makeApiCall('GET', movieUrl,null)
    .then(movie=>{ 
            movieArr = movie.data;
            console.log(movieArr);
            createMovies(movieArr.reverse());
            tooltip();
         })
    .catch((err)=>{
         snackbar(err,'error');
    })
    .finally(()=>{ 
         spinner.classList.add('d-none');
    })
    



function createMovies(arr){ 
         
      let res =" "; 

    arr.forEach(ele=>{ 
              res += `<div class="col-md-4 mb-4" id=${ele.id}>
                    <div class="card movieCard h-100">
                         <div class="card-header d-flex justify-content-between" >
                            <h4 data-toggle="tooltip" data-placement="top" title="${ele.title}">${ele.title}</h4>
                             <h3 class="badge ${setRating(ele.rating)}">${ele.rating}</h3>
                         </div>
                          
                            <div class="card-body">
                                <figure>
                                        <img src="${ele.image}" alt=""> 
                                    <figcaption>
                                           <p>${ele.description}</p>

                                    </figcaption>
                                </figure>
                            </div>
                            <div class="card-footer d-flex justify-content-between ">
                                <button onclick="onEdit(this)" class="btn btn-inline-block btn-outline-primary">Edit</button>
                                <button onclick="onRemove(this)" class="btn btn-inline-block btn-outline-danger">Remove</button>

                            </div>
                    </div> 
                </div>
                `
    }) ;
    movieContainer.innerHTML= res;

}




function onSubmit(eve){
    spinner.classList.remove('d-none');
    eve.preventDefault();

 let newObj ={ 
       title:titleControl.value ,
       image:imageControl.value ,
       description:descriptionControl.value ,
       rating:ratingControl.value ,
       id:Date.now().toString()
    }
 
     movieArr.push(newObj);
   makeApiCall('POST', movieUrl,newObj)
     .then(()=>{ 
           createSingleCard(newObj)
           tooltip();  

       })
       .catch((err)=>{ 
             snackbar(err,'error');
       })
       .finally(()=>{
             spinner.classList.add('d-none');
       })

}



function createSingleCard(newObj){
       let div = document.createElement('div');
        div.id=newObj.id;
        div.className= `col-md-4 mb-4`
        div.innerHTML =` <div class="card movieCard h-100">
                         <div class="card-header d-flex justify-content-between" >
                            <h4 data-toggle="tooltip" data-placement="top" title="${newObj.title}">${newObj.title}</h4>
                             <h3 class="badge ${setRating(newObj.rating)}">${newObj.rating}</h3>
                         </div>
                          
                            <div class="card-body">
                                <figure>
                                        <img src="${newObj.image}" alt=""> 
                                    <figcaption>
                                           <p>${newObj.description}</p>

                                    </figcaption>
                                </figure>
                            </div>
                            <div class="card-footer d-flex justify-content-between ">
                                <button onclick="onEdit(this)" class="btn btn-inline-block btn-outline-primary">Edit</button>
                                <button onclick="onRemove(this)" class="btn btn-inline-block btn-outline-danger">Remove</button>

                            </div>
                    </div>`

           movieContainer.prepend(div);         
}




function onRemove(ele){
     let removeId= ele.closest('.col-md-4').id; 
     let removeUrl =`${movieUrl}/${removeId}`;
    
     Swal.fire({
        title: "Are you sure?",
        text: "You won't be able to revert this!",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#3085d6",
        cancelButtonColor: "#d33",
        confirmButtonText: "Yes, delete it!"
        }).then((result) => {
        if (result.isConfirmed){ 
            
            makeApiCall('DELETE', removeUrl,null)
              .then(()=>{
                  if(result.isConfirmed){ 
                     document.getElementById(removeId).remove();
                     snackbar('deleted successfully..' ,'success');
                  }
              }) 
              .catch(()=>{ 
                   snackbar('failed to delete','error'); 
              })
              .finally(()=>{ 
                    spinner.classList.add('d-none');
              })
           }
        });
}



function onEdit(ele){ 
      let editId= ele.closest('.col-md-4').id;
       localStorage.setItem('editId',editId); 
      let editObj =movieArr.find(movie=>movie.id==editId);
       
      titleControl.value= editObj.title ;
      imageControl.value= editObj.image ;
      descriptionControl.value= editObj.description ;
      ratingControl.value= editObj.rating ;
        
      addMovie.classList.add('d-none');
      updateMovie.classList.remove('d-none');
      window.scrollTo({top:0,behavior:'smooth'});

}

function onUpdate(){ 
    let updateId= localStorage.getItem('editId');
   
    let updateUrl =`${movieUrl}/${updateId}`;
   
    let getindex = movieArr.findIndex(movie=>movie.id===updateId);
   
    let updateObj ={ 
            title:titleControl.value ,
            image:imageControl.value ,
            description:descriptionControl.value ,
            rating:ratingControl.value ,
            id:updateId
    }
 
      movieArr[getindex]= updateObj; 
       makeApiCall('PATCH', updateUrl,updateObj)
        .then(()=>{ 
               updatedProduct(updateObj);
               tooltip();
        })
        .catch((err)=>{ 
                snackbar(err,'error')
        })
        .finally(()=>{ 
             spinner.classList.add('d-none');
        })
}

function updatedProduct(updateObj){ 
        let updateId = localStorage.getItem('editId');
        let div  =document.getElementById(updateId);
       div.innerHTML =`<div class="card movieCard h-100">
                         <div class="card-header d-flex justify-content-between" >
                            <h4 data-toggle="tooltip" data-placement="top" title="${updateObj.title}">${updateObj.title}</h4>
                             <h3 class="badge ${setRating(updateObj.rating)}">${updateObj.rating}</h3>
                         </div>
                          
                            <div class="card-body">
                                <figure>
                                        <img src="${updateObj.image}" alt=""> 
                                    <figcaption>
                                           <p>${updateObj.description}</p>

                                    </figcaption>
                                </figure>
                            </div>
                            <div class="card-footer d-flex justify-content-between ">
                                <button onclick="onEdit(this)" class="btn btn-inline-block btn-outline-primary">Edit</button>
                                <button onclick="onRemove(this)" class="btn btn-inline-block btn-outline-danger">Remove</button>

                            </div>
                    </div>`
      addMovie.classList.remove('d-none');
      updateMovie.classList.add('d-none');
      div.scrollIntoView({block:'center',behavior:'smooth'});
      movieForm.reset();
       snackbar('updated successfully', 'success');
}

movieForm.addEventListener('submit', onSubmit); 

updateMovie.addEventListener('click', onUpdate);