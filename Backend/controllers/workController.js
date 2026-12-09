const work = require('../modules/work')

exports.getWork = async (req,res)=>
{
    try{
        const data = await work.find();
        res.status(200).json(data);
    }
    catch(err)
    {
        res.status(401).send(err);
    }
}

exports.getWorkById = async(req,res)=>
{
    try{
        const data = await work.findById(req.params.id);
        if (!data) {
            return res.status(404).json({ message: 'Work not found' });
        }
        res.status(200).json(data);
    }
    catch(err)
    {
        res.status(401).send(err);
    }
}

exports.postWork = async (req,res)=>
{
    try{
        const newWork = new work(req.body);
        const data = await newWork.save();
        res.status(201).json(data);
    }
    catch(err)
    {
        res.status(400).send(err);
    }
}

exports.putWork = async (req,res)=>
{
    try {
        const data = await work.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true
        });
        if (!data) {
            return res.status(404).json({ message: 'Work not found' });
        }
        res.status(200).json(data);
    }
    catch(err)
    {
        res.status(400).send(err);
    }
}

exports.deleteWork = async (req,res)=>
{
    try {
        const data = await work.findByIdAndDelete(req.params.id);
        if (!data) {
            return res.status(404).json({ message: 'Work not found' });
        }
        res.status(200).json({
            message : "Work Deleted Successfully"
        });
    }
    catch(err)
    {
        res.status(400).send(err);
    }
}

