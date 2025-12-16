import React, { useState, useCallback, useEffect } from 'react'
import LeftBar from './LeftBar'
import MainContent from './MainContent'
import RightBar from './RightBar'
import { Search, Bell, Comments, Settings, Plus } from '../../../components/icons/Icons'
import { Col, Row } from 'react-bootstrap'

import OriginalNotification from "../OriginalNotification"
import { useNavigate } from 'react-router-dom'

import { recentDraftListPath } from '../../../services/config'
import { ancemntNotification, initNotification } from '../../../redux/slices/announcementSlice'
import { useSelect } from '../../../services/commonServices'
import { useDispatch } from 'react-redux'

const Index = () => {
  const userData = JSON.parse(localStorage.getItem("user_data")) || {}

  const navigate = useNavigate()

  const dispatch = useDispatch()
  const socialHubStore = useSelect("announce")

  const [activeTab, setActiveTab] = useState("");
  const [socialData, setSocialData] = useState([]);
  const [trendingTags, setTrendingTags] = useState([]);
  const [mostEngaged, setMostEngaged] = useState([]);
  const [upcomingEvents, setUpcomingEvents] = useState([]);
  const [yourActivity, setYourActivity] = useState([]);
  const [connectWith, setConnectWith] = useState([])
  const [serachHubs, setSerachHubs] = useState('')

  // Get template list functions are here ------------------
  const getTemplateList = useCallback(() => {
    const formData = {
      path: recentDraftListPath,
      data: {
        "userId": userData.user_id,
        "isDraft": "2"
      }
    }
    dispatch(ancemntNotification(formData))
  }, [])

  useEffect(() => { getTemplateList() }, [])

  useEffect(() => {
    if (socialHubStore?.ancemntNotificationSuccess) {
      setSocialData(socialHubStore.ancemntNotificationData || [])
      dispatch(initNotification())
    }
  }, [socialHubStore])


  // Handle tab selections ----------------------------------
  const handleActiveTab = (item) => {
    setActiveTab(item)
  }
  // Handle search social hubs ------------------------------
  const navigateToAddAnnouncement = () => {
    navigate("/add-announcement")
  }

  return (
    <div className='section-sosial-hub'
      style={{
        marginTop: activeTab == "leave" || activeTab == "offsite" || activeTab == "regularisation" || activeTab == "halfDay" ?
          "-20px" : "-40px"
      }}
    >
      <div className='social-hub-header'>
        <h3 className='hub-title color-white font-weight-200'>Employee Social Hub</h3>
        {
          activeTab == "leave" || activeTab == "offsite" || activeTab == "regularisation" || activeTab == "halfDay" ? <div></div> :

            <>
              <div className='hub-search-container'>
                <input value={serachHubs} placeholder='Search posts, tags or people' className='universal-input' />
                <Search class_name={"search-icon"} />
              </div>

              <div className='notification-panel'>
                <span> <Bell class_name='color-white icon' /> </span>
                <span> <Comments class_name='color-white icon' /> </span>
                <span> <Settings class_name='color-white icon' /> </span>
                <button
                  type="button"
                  className="universal-btn border-radius-8px"
                  onClick={navigateToAddAnnouncement}
                ><Plus /> Add Announcement</button>
              </div>
            </>

        }

      </div>

      <Row>
        <Col sm="3" className='padding-10'>
          <LeftBar activeTab={activeTab} handleActiveTab={handleActiveTab} />
        </Col>
        {
          activeTab == "leave" || activeTab == "offsite" || activeTab == "regularisation" || activeTab == "halfDay" ?
            <Col sm="9">
              <OriginalNotification active_tab={activeTab} />
            </Col>
            : <>
              <Col sm="6" className='padding-10'>
                {Array.isArray(socialData) && socialData.length > 0 && (
                  <MainContent socialData={socialData} />
                )}

              </Col>
              <Col sm="3" className='padding-10'>
                <RightBar handleActiveTab={handleActiveTab} trendingTags={trendingTags} mostEngaged={mostEngaged} upcomingEvents={upcomingEvents} yourActivity={yourActivity} connectWith={connectWith} />
              </Col>
            </>
        }
      </Row>
    </div>
  )
}

export default Index