const asyncHaddler = (fn)=>{
    return function(req,res,next){
        fn(req,res,next).catch(err=>next(err))
    }
}

export default asyncHaddler;