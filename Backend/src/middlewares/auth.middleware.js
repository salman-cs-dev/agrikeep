const { FarmerSession } = require("../models");

const verifyFarmerToken = async (req, res, next) => {

    if (!req.session?.farmer) {
        return res.status(401).json({
            success: false,
            message: "Session expired. Please login again.",
            code: "SESSION_EXPIRED"
        });
    }

    const sessionExists = await FarmerSession.findOne({
        sessionId: req.sessionID,
        farmerId: req.session.farmer.id
    });

    if (!sessionExists) {
        return res.status(401).json({
            success: false,
            message: "Session expired. Please login again.",
            code: "SESSION_EXPIRED"
        });
    }

    req.farmer = req.session.farmer;
    next();
};

module.exports = verifyFarmerToken ;
