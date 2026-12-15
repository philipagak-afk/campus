const Report = require('../models/Report')
const User = require('../models/User')
const Product = require('../models/Product')
 

const createReport = async (req, res) => {
  try {
    const {
      reportedUser,
      reportedProduct,
      reason,
      description,
    } = req.body

    if (!reportedUser && !reportedProduct) {
      return res.status(400).json({
        success: false,
        message: 'You must provide a user or product to report',
      })
    }

    const validReasons = [
      'fraud',
      'fake-listing',
      'inappropriate-content',
      'harassment',
      'spam',
      'other',
    ]

    if (!validReasons.includes(reason)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid report reason',
      })
    }

    if (reportedUser) {
      const user = await User.findById(reportedUser)

      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'Reported user not found',
        })
      }

      if (reportedUser === req.user._id.toString()) {
        return res.status(400).json({
          success: false,
          message: 'You cannot report yourself',
        })
      }
    }

    if (reportedProduct) {
      const product = await Product.findById(reportedProduct)

      if (!product) {
        return res.status(404).json({
          success: false,
          message: 'Reported product not found',
        })
      }
    }

    const report = await Report.create({
      reportedBy: req.user._id,
      reportedUser: reportedUser || null,
      reportedProduct: reportedProduct || null,
      reason,
      description,
    })

    res.status(201).json({
      success: true,
      message: 'Report submitted successfully',
      report,
    })
  } catch (error) {
    console.error('Create report error:', error)

    res.status(500).json({
      success: false,
      message: 'Unable to submit report',
    })
  }
}
 

const getMyReports = async (req, res) => {
  try {
    const reports = await Report.find({
      reportedBy: req.user._id,
    })
      .populate('reportedUser', 'fullName profilePicture')
      .populate('reportedProduct', 'title price images')
      .sort({ createdAt: -1 })

    res.status(200).json({
      success: true,
      totalReports: reports.length,
      reports,
    })
  } catch (error) {
    console.error('Get my reports error:', error)

    res.status(500).json({
      success: false,
      message: 'Unable to retrieve your reports',
    })
  }
}



const getAllReports = async (req, res) => {
  try {
    const reports = await Report.find()
      .populate('reportedBy', 'fullName email')
      .populate('reportedUser', 'fullName email')
      .populate('reportedProduct', 'title price')
      .sort({ createdAt: -1 })

    res.status(200).json({
      success: true,
      totalReports: reports.length,
      reports,
    })
  } catch (error) {
    console.error('Get all reports error:', error)

    res.status(500).json({
      success: false,
      message: 'Unable to retrieve reports',
    })
  }
}


const getReportById = async (req, res) => {
  try {
    const report = await Report.findById(req.params.id)
      .populate('reportedBy', 'fullName email')
      .populate('reportedUser', 'fullName email')
      .populate('reportedProduct', 'title price images')

    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Report not found',
      })
    }

    res.status(200).json({
      success: true,
      report,
    })
  } catch (error) {
    console.error('Get report error:', error)

    res.status(500).json({
      success: false,
      message: 'Unable to retrieve report',
    })
  }
}


const updateReportStatus = async (req, res) => {
  try {
    const report = await Report.findById(req.params.id)

    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Report not found',
      })
    }

    const { status, adminNote } = req.body

    const validStatuses = [
      'pending',
      'reviewed',
      'resolved',
      'dismissed',
    ]

    if (status !== undefined && !validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid report status',
      })
    }

    if (status !== undefined) {
      report.status = status
    }

    if (adminNote !== undefined) {
      report.adminNote = adminNote
    }

    await report.save()

    res.status(200).json({
      success: true,
      message: 'Report updated successfully',
      report,
    })
  } catch (error) {
    console.error('Update report status error:', error)

    res.status(500).json({
      success: false,
      message: 'Unable to update report',
    })
  }
}


const deleteReport = async (req, res) => {
  try {
    const report = await Report.findById(req.params.id)

    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Report not found',
      })
    }

    await report.deleteOne()

    res.status(200).json({
      success: true,
      message: 'Report deleted successfully',
    })
  } catch (error) {
    console.error('Delete report error:', error)

    res.status(500).json({
      success: false,
      message: 'Unable to delete report',
    })
  }
}

module.exports = {
  createReport,
  getMyReports,
  getAllReports,
  getReportById,
  updateReportStatus,
  deleteReport,
}