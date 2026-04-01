const e = require('express');
const express = require('express');
const mysql = require('mysql2');
const bcrypt  = require('bcryptjs');
const  jwt  =  require('jsonwebtoken')

const   app = express();
app.use(express.json());

const   db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'l5_sod_2026' ,
    port:3307
});

db.connect((err)=>{
    if(err){
        console.log('Error connecting to the database:', err);
    } else{
        console.log('Connected to the database successfully!');
    }
})

//!  api  for  get all  classes
app.get('/api/classes', (req, res)=>{
    let sql = "select * from classes";
    db.query(sql, (err, result)=>{
        if(err){
            console.log('error in fetch classes', err); 
            res.status(500).json({ error: 'Failed to fetch classes' });
        }else{
            res.status(200).json(result);
        }
    });
});

//!  api  for  get  class by id
app.get('/api/classes/:id', (req, res)=>{
    let id  =  req.params.id;
  let  sql = "select  *  from classes where class_id = ? ";  ;
  db.query(sql,[id], (err, result)=>{
    if(err){
        console.log('error  in fetch  classes ', err);
        res.status(500).json({ error: 'Failed to fetch classes' });
        
    }else{
        res.status(200).json(result);
    }
  })
})
//!  api  to  create  class

app.post('/api/classes', (req, res) =>{ 
    let  class_name =  req.body.class_name;
    let  sql = "insert into classes (class_name) values (?)";
    db.query(sql, [class_name], (err, result)=>{
        if(err){
            console.log('error in creating class', err);
            res.status(500).json({ error: 'Failed to create class' });
        }else{
            res.status(201).json({ message: 'Class created successfully', classId: result.insertId });
        }
})
})

//!    make   api    to   return   students  info by  id       formt    can be   
/*
{
id:  1,
name:  'ahmed',
age:  20,
class_name:  'level  5  sod '
}

?  use  join   to  combine  students  and  classes  table
! 10 minutes   /  5 marks



*/


app.get('/api/students/:id', (req, res)=>{
    let   sdt_id  =   req.params.id;
    let  sql  =  `select  full_name, age, nid,  class_name
     from  students join classes
      on   students.class_id= classes.class_id 
       where  id  =  ?`;
    db.query(sql, [sdt_id], (err, result)=>{
        if(err){
            console.log('error  in fecth  students ', err);
            res.status(500).json({error: 'Failed to fetch student information' });
            
        }  else{
            res.status(200).json(result)
        }
    })
})

// api for  get all students 

app.get('/api/students', (req, res)=>{
    let sql  =   "  select   *  from students";
    db.query(sql, (err, result)=>{
        if(err){
            console.log('fail ot  get students', err);
            res.status(500).json({error:"  sorry "})
            
        }else{
            res.status(200).json(result);
        }
    })
})

//!  endpoints  for  create  students 
/*
{
  let req.body =   "full_name":"Aline Hirwa",
    "age":12,
    "nid":"111111111",
    "class_id":1
    }
*/
app.post('/api/students', (req, res)=>{
// let  full_name = req.body.full_name;  // 
// let age =  req.body.age;
// let nid =  req.body.nid;
// let  class_id =  req.body.class_id;

let  {full_name, age, nid, class_id} =  req.body;
let sql  =  "insert into students(full_name, age, nid, class_id) VALUES(?, ?, ?, ?)";
db.query(sql,[full_name, age, nid , class_id], (err, results)=>{
    if(err){
        console.log('fail to  create  user', err);
        res.status(500).json({error:  'fail to  create  students  check your  data  well'})

        
    }else{
        res.status(201).json({message: 'students  created  sucessfull'})
    }
})
})

app.put('/api/students/:id', (req, res)=>{
    let stud_id=  req.params.id;
    let  {full_name, age, nid, class_id} =  req.body;
    let  sql =  ` UPDATE students 
    set full_name= ?,
    age= ?,
    nid=?,
    class_id=?
    WHERE id = ? `

    let  getstd = " select  * from students where  id = ?";
    db.query(getstd, [stud_id], (err, results)=>{
        if(err){
            console.log('fail to  fetch students', err);
            res.status(500).json({error: "fail to ftech "})
            
        }else if(results.length == 0){
            res.status(404).json({message: "student  with  this  id  not  found"})
        } else{
            db.query(sql, [full_name, age, nid , class_id, stud_id], (err, results)=>{
        if(err){
            console.log('error  in update  students');
            res.status(500).json({ errror:"fail to  upadte student"})
            
        }else{
            res.status(201).json({message: "update  sucessfull"})
        }
       });
        }
    })

    

});

//  add remaing  crud apis
//! delete students



//! --------------   authentication   &  authorization -------------

//! api   for  register (signup)

app.post('/api/register',  async (req, res)=>{

    let  {email, password, role} = req.body;
    let  hashedpassword = await  bcrypt.hash(password, 10);

    let  sql =  `INSERT INTO users( email,password, role) 
    VALUES (?,?,?)`; 

    db.query(sql, [email, hashedpassword, role], (err, result)=>{
        if(err){
            console.log('error', err);
            res.status(500).json({error: "error  in create  user"})
            
        } else{
            res.status(201).json({messsage:'user  created  sucess'})
        }
    })

})

//!login  endpoint

app.post('/api/login', async (req, res) => {

    let { email, password } = req.body;

    let user = "select * from users where email = ?";

    db.query(user, [email], async (err, result) => {

        if (err) {
            return res.status(500).json({ error: 'fail to login' });
        }

        if (result.length === 0) {
            return res.status(400).json({ message: "invalid email or password" });
        }

        let userdata = result[0];

        // ✅ FIX HERE
        let ismatch = await bcrypt.compare(password, userdata.password);

        if (!ismatch) {
            return res.status(400).json({ message: "invalid email or password" });
        }

        const token = jwt.sign(
            { id: userdata.id, role: userdata.role },
            'SECRETEKEY4893284098409024294023',
            { expiresIn: '1d' }
        );

        res.status(200).json({
            message: 'login successful',
            token: token
        });
    });
});

app.listen(3000,  ()=>{
    console.log('our Server is running on port 3000...');
});