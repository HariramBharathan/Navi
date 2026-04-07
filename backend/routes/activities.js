const express = require('express');
const router = express.Router();
const Activity = require('../models/Activity');
const User = require('../models/User');

const calculateScore = (type) => {
    switch (type) {
        case 'INTERNSHIP': return 50;
        case 'HACKATHON': return 40;
        case 'COMPETITION': return 30;
        case 'WORKSHOP': return 20;
        default: return 0;
    }
};

const formatActivity = (doc) => {
    let obj = doc.toObject();
    obj.id = obj._id;
    return obj;
}

router.post('/', async (req, res) => {
    try {
        const { userId, title, type, description, startDate, endDate } = req.body;
        const user = await User.findById(userId);
        if(!user) return res.status(404).json({error: "User not found"});

        const activity = new Activity({
            user: userId,
            title,
            type,
            description,
            startDate: new Date(startDate),
            endDate: endDate ? new Date(endDate) : null,
            score: calculateScore(type)
        });
        await activity.save();
        res.json(formatActivity(activity));
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.get('/user/:userId', async (req, res) => {
    try {
        const activities = await Activity.find({ user: req.params.userId }).sort('-createdAt');
        res.json(activities.map(formatActivity));
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.get('/user/:userId/status/:status', async (req, res) => {
    try {
        const activities = await Activity.find({ 
            user: req.params.userId, 
            status: req.params.status.toUpperCase() 
        }).sort('-createdAt');
        res.json(activities.map(formatActivity));
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.put('/:activityId/submit', async (req, res) => {
    try {
        const activity = await Activity.findByIdAndUpdate(
            req.params.activityId, 
            { status: 'PENDING_APPROVAL', updatedAt: new Date() },
            { new: true }
        );
        res.json(formatActivity(activity));
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.get('/user/:userId/score', async (req, res) => {
    try {
        const activities = await Activity.find({ user: req.params.userId, status: 'APPROVED' });
        const totalScore = activities.reduce((sum, act) => sum + (act.score || 0), 0);
        res.json({ totalScore });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.get('/user/:userId/stats', async (req, res) => {
    try {
        const userId = req.params.userId;
        const activities = await Activity.find({ user: userId });
        
        let pending = 0, approved = 0, upcoming = 0;
        activities.forEach(a => {
            if (a.status === 'PENDING_APPROVAL') pending++;
            else if (a.status === 'APPROVED') approved++;
            else if (a.status === 'UPCOMING') upcoming++;
        });

        res.json({ pendingCount: pending, approvedCount: approved, upcomingCount: upcoming });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.get('/user/:userId/breakdown', async (req, res) => {
    try {
        const activities = await Activity.find({ user: req.params.userId, status: 'APPROVED' });
        const breakdown = { INTERNSHIP: 0, HACKATHON: 0, COMPETITION: 0, WORKSHOP: 0 };
        
        activities.forEach(a => {
            if(breakdown[a.type] !== undefined) breakdown[a.type]++;
        });
        res.json(breakdown);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
