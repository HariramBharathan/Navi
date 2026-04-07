const express = require('express');
const router = express.Router();
const Activity = require('../models/Activity');
const User = require('../models/User');

const formatActivity = (doc) => {
    let obj = doc.toObject ? doc.toObject() : doc;
    obj.id = obj._id;
    if(obj.user && obj.user._id) {
        obj.user.id = obj.user._id;
    }
    return obj;
}

router.get('/activities/pending', async (req, res) => {
    try {
        const activities = await Activity.find({ status: 'PENDING_APPROVAL' })
                                         .populate('user', 'id fullName department username role email')
                                         .sort('-createdAt');
        res.json(activities.map(formatActivity));
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.get('/activities/all', async (req, res) => {
    try {
        const activities = await Activity.find()
                                         .populate('user', 'id fullName department username role email')
                                         .sort('-createdAt');
        res.json(activities.map(formatActivity));
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.post('/activities/:activityId/approve', async (req, res) => {
    try {
        const { adminId, remarks } = req.body;
        const activity = await Activity.findByIdAndUpdate(
            req.params.activityId,
            { status: 'APPROVED', updatedAt: new Date() },
            { new: true }
        ).populate('user');
        res.json({ success: true, activity: formatActivity(activity) });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.post('/activities/:activityId/reject', async (req, res) => {
    try {
        const { adminId, remarks } = req.body;
        const activity = await Activity.findByIdAndUpdate(
            req.params.activityId,
            { status: 'REJECTED', updatedAt: new Date() },
            { new: true }
        ).populate('user');
        res.json({ success: true, activity: formatActivity(activity) });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.get('/leaderboard', async (req, res) => {
    try {
        // Simple aggregation to get top students based on approved activity score
        const approvedActivities = await Activity.find({ status: 'APPROVED' }).populate('user');
        let scores = {};
        let depts = {};
        
        approvedActivities.forEach(a => {
            if(!a.user) return;
            const uid = a.user._id.toString();
            if(!scores[uid]) {
                scores[uid] = {
                    id: uid,
                    fullName: a.user.fullName,
                    department: a.user.department,
                    totalScore: 0
                };
            }
            scores[uid].totalScore += (a.score || 0);
        });

        let leaderboard = Object.values(scores).sort((a,b) => b.totalScore - a.totalScore);
        res.json(leaderboard);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.get('/students/performance', async (req, res) => {
    try {
        // Returns the same format as leaderboard for now, or just all students with scores
        const students = await User.find({ role: 'STUDENT' });
        const approvedActivities = await Activity.find({ status: 'APPROVED' });
        
        let performance = students.map(st => {
            let acts = approvedActivities.filter(a => a.user && a.user.toString() === st._id.toString());
            let totalScore = acts.reduce((sum, a) => sum + (a.score||0), 0);
            return {
                id: st._id,
                fullName: st.fullName,
                department: st.department,
                totalScore: totalScore
            };
        });
        
        res.json(performance);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
