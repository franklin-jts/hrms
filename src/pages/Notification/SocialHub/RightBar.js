import React, { useState } from 'react'
import { Fire, Trophy, ChartLine, CalendarAlt, CakeCandles, Users, ChartPie, Gift, UserPlus, Plus } from '../../../components/icons/Icons'
import Image3 from "../../../assets/Images/img (3).png"
const RightBar = ({ ...props }) => {

    const [trandingTags, setTrandingTags] = useState([
        { id: 1, label: "Appreciation", color: "#8660F8" },
        { id: 2, label: "BirthdayWishes", color: "#F472B6" },
        { id: 3, label: "FestiveVibes", color: "#4ADE80" },
        { id: 4, label: "TeamWork", color: "#60A5FA" },
        { id: 5, label: "Achievement", color: "#FACC15" },
        { id: 6, label: "Innovation", color: "#818CF8" }
    ])

    const [mostEngaged, setMostEngaged] = useState([
        { id: 1, icon: "", image: Image3, isImage: true, label: "Mike's Birthday", tag: "156 interactions", color: "" },
        { id: 2, icon: <Trophy />, image: "", isImage: false, label: "Q4 Performance Awards", tag: "156 interactions", color: "#FACC15" },
        { id: 3, icon: <CalendarAlt />, image: "", isImage: false, label: "Diwali Celebrations", tag: "156 interactions", color: "#FB923C" },
    ])

    const [upcomingEvents, setUpcomingEvents] = useState([
        { id: 1, icon: <CakeCandles />, label: "Sarah's Birthday Celebration", days: "Tomorrow", color: "#F472B6" },
        { id: 2, icon: <Users />, label: "Team Building", days: "Dec 15", color: "#FACC15" },
        { id: 3, icon: <Gift />, label: "Diwali Celebrations", days: "Emma - 3 years", color: "#FB923C" },
    ])

    const [activity, setActivity] = useState([
        { id: 1, label: "Posts Liked", count: "12", color: "#8660F8" },
        { id: 2, label: "Comments Made", count: "30", color: "#60A5FA" },
        { id: 3, label: "Posts Shared", count: "5", color: "#4ADE80" },
        { id: 4, label: "Appreciations Given", count: "5", color: "#FACC15" },
    ])

    const [connectWith, setConnectWith] = useState([
        { id: 1, image: Image3, name: "Robert Kim", designation: "Design Team" },
        { id: 1, image: Image3, name: "Lisa Chen", designation: "Marketing" },
    ])

    return (
        <div className='right-bar'>
            <h3 className='color-white d-flex align-items-center gap-2 mb-2'> <Fire class_name={"orange-text-one"} /> Trending Tags</h3>
            <div className='setting-border height-auto tranding-tags-container p-3 mb-4'>
                {
                    trandingTags.map(item => {
                        return <span className='tranding-tags' key={item.id} style={{ background: `color-mix(in srgb, ${item.color}, transparent 80%)`, color: item.color }}>
                            #{item.label}</span>
                    })
                }
            </div>
            {/* ------------------------ */}

            <h3 className='color-white d-flex align-items-center gap-2 mb-2'> <ChartLine class_name={"text-green"} /> Most Engaged</h3>
            <div className='setting-border height-auto tranding-tags-container p-3'>
                {
                    mostEngaged.map(item => {
                        return <div className='d-flex align-items-center gap-2' key={item.id} >
                            {item.isImage ? <img src={item.image} /> : <span className='tag-span' style={{ background: `color-mix(in srgb, ${item.color}, transparent 80%)`, color: item.color }}>{item.icon}</span>} <div>
                                <h3 className='color-white font-weight-200'>{item.label}</h3>
                                <h5 className='color-gray font-14 font-weight-200'>{item.tag}</h5>
                            </div>
                        </div>
                    })
                }
            </div>
            {/* ------------------------ */}

            <h3 className='color-white d-flex align-items-center gap-2 mb-2 mt-3'> <CalendarAlt class_name={"text-info"} />Upcoming Events</h3>
            <div className='setting-border height-auto tranding-tags-container p-3'>
                {
                    upcomingEvents.map(item => {
                        return <div className='d-flex align-items-center gap-2' key={item.id} style={{ background: `color-mix(in srgb, ${item.color}, transparent 90%)`, color: item.color, border: `1px solid color-mix(in srgb, ${item.color}, transparent 50%)`, padding: "10px", borderRadius: "8px", width: "100%" }} >
                            {item.isImage ? <img src={item.image} /> : <span className='tag-span' style={{ background: `color-mix(in srgb, ${item.color}, transparent 80%)`, color: item.color }}>{item.icon}</span>} <div>
                                <h3 className='color-white font-weight-200'>{item.label}</h3>
                                <h5 className='color-gray font-14 font-weight-200'>{item.days}</h5>
                            </div>
                        </div>
                    })
                }
            </div>
            {/* ------------------------ */}


            <h3 className='color-white d-flex align-items-center gap-2 mb-2 mt-3'> <ChartPie class_name={"text-purple"} />Your Activity</h3>
            <div className='setting-border height-auto p-3'>
                {
                    activity.map(item => {
                        return <div className='d-flex align-items-center justify-content-between gap-2 mb-2' key={item.id}>
                            <span className='color-white'>{item.label}</span>
                            <span style={{ color: item.color }}>{item.count}</span>
                        </div>
                    })
                }
            </div>

            {/* ----------------------- */}
            <h3 className='color-white d-flex align-items-center gap-2 mb-2 mt-3'> <UserPlus class_name={"text-green"} />Connect With</h3>
            <div className='setting-border height-auto p-3'>
                {
                    connectWith.map(item => {
                        return <div className='d-flex align-items-center justify-content-between gap-2 mb_3' key={item.id}>
                            <div className='d-flex align-items-center gap-2'>
                                <img src={item.image} alt='Image' style={{width: "48px", height: "48px", borderRadius: "50px"}} />
                                <div>
                                    <h3 className='font-weight-200 color-white'>{item.name}</h3>
                                    <h5 className='font-weight-200 font-14 color-gray'>{item.designation}</h5>
                                </div>
                            </div>
                            <Plus class_name={"text-purple font-20"} />
                        </div>
                    })
                }

            </div>
            {/* ----------------------- */}

        </div>
    )
}

export default RightBar