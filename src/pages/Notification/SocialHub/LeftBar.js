import React, { useState, useCallback, useEffect } from 'react'
import { House, CakeCandles, Star, Gifts, Horn, PollVertical, Envelope, Pinned, CalendarAlt, LocationDot, Clock, UserTie, Heart, At, Inbox, Plus } from '../../../components/icons/Icons'
import {
  getNotificationsPath,
  notifyApproveRequestPath,
} from "../../../services/config";
import { useDispatch, useSelector } from 'react-redux';
import { getAncemntNotiCountData, initNotiCountState } from '../../../redux/slices/announcementSlice';
import { useSelect } from '../../../services/commonServices';


const LeftBar = ({ activeTab, handleActiveTab, notificationCounts }) => {
  const user = JSON.parse(localStorage.getItem("user_data")) || {}

  const dispatch = useDispatch()
  const ancemntStore = useSelect("announce")

  const [notiCounts, setNotiCounts] = useState({
    Leave: 0,
    Regularization: 0,
    Offsite: 0,
    Permission: 0,
    Other: 0,
  });

  const [postList, setPostList] = useState([
    { id: 1, lable: "All Posts", value: "allPosts", count: "0", icon: <House class_name={"icon"} />, iconColor: "birthday-icon" },
    { id: 2, lable: "Birthdays", value: "allPosts", count: "0", icon: <CakeCandles class_name={"icon birthday-icon"} />, iconColor: "" },
    { id: 3, lable: "Appreciations", value: "allPosts", count: "0", icon: <Star class_name={"icon start-icon"} />, iconColor: "" },
    { id: 4, lable: "Festivals", value: "allPosts", count: "0", icon: <Gifts class_name={"icon festival-icon"} />, iconColor: "" },
    { id: 5, lable: "Announcements", value: "allPosts", count: "0", icon: <Horn class_name={"icon announcement-icon"} />, iconColor: "" },
    { id: 6, lable: "Polls", value: "allPosts", count: "0", icon: <PollVertical class_name={"icon poll-icon "} />, iconColor: "" },
    { id: 7, lable: "Message", value: "allPosts", count: "0", icon: <Envelope class_name={"icon message-icon"} />, iconColor: "" },
    { id: 8, lable: "Pinned Posts", value: "allPosts", count: "0", icon: <Pinned class_name={"icon pinned-icon"} />, iconColor: "" },
  ])

  const [systemRequest, setSystemRequest] = useState([])

  const [messageFilter, setMessageFilter] = useState([
    { id: 1, lable: "Inbox", value: "allPosts", count: "0", icon: <Inbox class_name={"icon text-info"} />, iconColor: "#60A5FA" },
    { id: 2, lable: "HR Notices", value: "allPosts", count: "0", icon: <UserTie class_name={"icon gageri-text"} />, iconColor: "#F87171" },
    { id: 3, lable: "Personalized", value: "allPosts", count: "0", icon: <Heart class_name={"icon birthday-icon"} />, iconColor: "#F472B6" },
    { id: 4, lable: "Mentions", value: "allPosts", count: "0", icon: <At class_name={"icon text-purple"} />, iconColor: "#8660F8" },
  ])

  const getNotification = useCallback(() => {
    const path = `${getNotificationsPath}${user.user_id}`;
    dispatch(getAncemntNotiCountData(path));
  }, [dispatch, user.user_id]);

  useEffect(() => {
    getNotification()
  }, [])

  useEffect(() => {
    if (ancemntStore.notiCountSuccess) {
      const leave = ancemntStore.notiCountData?.leaveRequests?.filter(
        (v) => v.referenceId === "1" && v.approved === "0"
      ) || [];

      const regularization = ancemntStore.notiCountData?.leaveRequests?.filter(
        (v) => v.referenceId === "2"
      ) || [];

      const offsite = ancemntStore.notiCountData?.leaveRequests?.filter(
        (v) => v.referenceId === "3" && v.approved === "0"
      ) || [];

      const permission = ancemntStore.notiCountData?.leaveRequests?.filter(
        (v) => v.referenceId === "4" && v.approved === "0"
      ) || [];

      const other = ancemntStore.notiCountData?.leaveRequests?.filter(
        (v) => !["1", "2", "3", "4"].includes(v.referenceId)
      ) || [];


      setSystemRequest([
        { id: 1, lable: "Leave Requests", value: "leave", count: leave.length, icon: <CalendarAlt class_name={"icon text-purple"} />, iconColor: "#F87171" },
        { id: 2, lable: "Offsite Requests", value: "offsite", count: offsite.length, icon: <LocationDot class_name={"icon text-purple"} />, iconColor: "#FB923C" },
        { id: 3, lable: "Regularisation Requests", value: "regularisation", count: regularization.length, icon: <Clock class_name={"icon text-purple"} />, iconColor: "#FACC15" },
        { id: 4, lable: "Others", value: "halfDay", count: other.length, icon: <Clock class_name={"icon text-purple"} />, iconColor: "#60A5FA" },
      ])
      setNotiCounts((pre) => ({
        ...pre,
        Leave: leave.length,
        Regularization: regularization.length,
        Offsite: offsite.length,
        Permission: permission.length,
        Other: other.length,
      }));

      console.log(other)
      dispatch(initNotiCountState())
    }
  }, [ancemntStore])



  const [activeItam, setActiveItem] = useState("All Posts");

  const handleActiveItem = (item) => {
    setActiveItem(item)
    handleActiveTab(item)
  }

  return (
    <div className='px-4 left-bar'>
      <h3 className='color-white font-weight-200'>Filter Posts</h3>
      <ul className='post-list-container'>
        {
          postList.map(item => {
            return <li onClick={() => handleActiveItem(item.lable)} className={activeItam == item.lable ? "active" : ""} key={item.id}>
              <span className='left-span'>{item.icon} {item.lable}</span>
              <span className='right-span'>{item.count}</span>
            </li>
          })
        }
      </ul>
      {/* ------------------------ */}
      <h3 className='text-purple'>System Requests</h3>
      <ul className='post-list-container'>
        {
          systemRequest.map(item => {
            return <li onClick={() => handleActiveItem(item.value)} className={activeItam == item.value ? "active" : ""} key={item.id}>
              <span className='left-span'>{item.icon} {item.lable}</span>
              <span className='right-span' style={{ background: `color-mix(in srgb, ${item.iconColor}, transparent 40%)`, color: "#fff" }}>{item.count}</span>
            </li>
          })
        }
      </ul>
      {/* ------------------------ */}
      <h3 className='text-purple'>Message Filters</h3>
      <ul className='post-list-container'>
        {
          messageFilter.map(item => {
            return <li onClick={() => handleActiveItem(item.lable)} className={activeItam == item.lable ? "active" : ""} key={item.id}>
              <span className='left-span'> <div style={{ color: `${item.iconColor} !important` }}>{item.icon} </div>{item.lable}</span>
              <span className='right-span' style={{ background: `color-mix(in srgb, ${item.iconColor}, transparent 40%)`, color: "#fff" }}>{item.count}</span>
            </li>
          })
        }
      </ul>


      <div className='setting-border height-auto p-3'>
        <h3 className='font-weight-200 color-white mb-3'>Quick Actions</h3>

        <button className='d-flex align-items-center justify-content-center padding-up-down-5 gap-2 universal-btn mb-3 width-100-percent'> <Plus /> Create Post </button>
        <button className='d-flex align-items-center justify-content-center padding-up-down-5 gap-2 universal-sec-btn mb-3 width-100-percent'> <CakeCandles /> Birthday Wish </button>
        <button className='d-flex align-items-center justify-content-center padding-up-down-5 gap-2 universal-sec-btn width-100-percent'> <Star /> Send Appreciation </button>
      </div>
    </div>
  )
}

export default LeftBar