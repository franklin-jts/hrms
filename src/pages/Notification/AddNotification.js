import React, { useEffect, useState, useCallback, useRef } from "react";
// Reusable components ------------------------------------
import AnnouncementType from "./AnnouncementType";
import AnnouncemntTemplate from "./AnnouncemntTemplate";
import LivePreview from "./LivePreview";
import QuickStatus from "./QuickStatus";
// third party library ------------------------------------
import { Col, Form, Row } from "react-bootstrap";
import ReactQuill from "react-quill";
import { useDropzone } from "react-dropzone";
import { ToastContainer, toast } from "react-toastify";
import Switch from "@mui/material/Switch";
import Dialog from "@mui/material/Dialog";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import { HexColorPicker } from "react-colorful";
import Select from "react-select";
// icons --------------------------------------------------
import { FiPlus } from "react-icons/fi";
import { RxCross2 } from "react-icons/rx";
import { FaCloudUploadAlt } from "react-icons/fa";
import { FaImage } from "react-icons/fa";
import { RiDeleteBinLine } from "react-icons/ri";
import { IoEyeOutline } from "react-icons/io5";
import { FaCamera } from "react-icons/fa6";
import { AiFillDislike } from "react-icons/ai";
import { FaThumbsUp } from "react-icons/fa6";
import { BsChatFill } from "react-icons/bs";
import { FaReply } from "react-icons/fa6";
import { PiPencilSimpleLine } from "react-icons/pi";
import { FaSave } from "react-icons/fa";
import { GrSend } from "react-icons/gr";
import { FaFileLines } from "react-icons/fa6";
import birthday from "../../assets/icons/🎂.png"
import onbording from "../../assets/icons/👋.png"
import sales from "../../assets/icons/🚀.png"
// Services -----------------------------------------
import { imageToBase64 } from "../../services/commonServices";
// Redux --------------------------------------------
import { ancemntSaveData, ancemntSaveDataOne, ancemntGetData, ancemntGetDataOne, ancemntGetDataThird, ancemntGetDataFourth, initAncemntState, getAnnouncementTitle, initAncmtTitleState } from "../../redux/slices/announcementSlice";
import { createAnnouncementTypePath, updateAnnouncementTypePath, announceEmpListPath, announceEmpGroupPath, getDepartmentListPath, saveAnnouncementPath, recentDraftListPath, getAnnouncementTitlePath } from "../../services/config";
import { useDispatch, useSelector } from "react-redux";
import { ArrowLeftLong } from "../../components/icons/Icons";
import { useNavigate } from "react-router-dom";

const AddNotification = () => {
  const navigate = useNavigate()
  const user = JSON.parse(localStorage.getItem("user_data")) || {}

  const dispatch = useDispatch()
  const announceStore = useSelector((state) => state.announce)
  const themeStore = useSelector((state) => state.theme)

  const containerRef = useRef(null);
  const [announcementType, setAnnouncementType] = useState(""); console.log("announcementType >--------->", announcementType)
  const [announcementTypeIcon, setAnnouncementTypeIcon] = useState("");
  const [value, setValue] = useState("");
  const [descriptionCount, setDescriptionCount] = useState(0);
  const MAX_SIZE = 10 * 1024 * 1024; // 10 MB
  const [files, setFiles] = useState([]);
  const [taggedEmpList, setTaggedEmpList] = useState([]);
  const [taggedEmpGroupList, setTaggedEmpGroupList] = useState([]);
  const [departmentList, setDepartmentList] = useState([]);
  const [usedSize, setUsedSize] = useState(0);
  const [createAnnType, setCreateAnnType] = useState(false);
  const [isEditAnnType, setIsEditAnnType] = useState(false);
  const [isEditAnnTypeSuccess, setIsEditAnnTypeSuccess] = useState(false);
  const [validated, setValidated] = useState(false);
  const [annTypeSubject, setAnnTypeSubject] = useState("");
  const [annTypeDataObj, setAnnTypeDataObj] = useState({
    announcementTitleId: "",
    subjectFlag: "",
    bodyContent: "",
    tagPeoples: "",
    tagGroups: "",
    announceBanner: null,
    announceBnrPrev: "",
    reactionAllowId: "",
    reactionDislikeId: "",
    commentId: "",
    repliesId: "",
    approveComments: "",
    allowPushNotify: "",
    pinTopFeed: "",
    allowPublishNowOrLater: "",
    scheduleDate: "",
    scheduleTime: "",
    visiblityId: "",
    departmentId: "",
    isSaveDraft: "",
    attachements: ""
  })
  const [selectedOptions, setSelectedOptions] = useState([]);
  const [selectedOptionsGroup, setSelectedOptionsGroup] = useState([]);
  const [selectedTagEmp, setSelectedTagEmp] = useState({
    list: []
  });

  const [selectedTagEmpGroup, setSelectedTagEmpGroup] = useState({
    list: []
  });

  const [color, setColor] = useState("");
  const [colorError, setColorError] = useState(false);
  const [annTypeData, setAnnTypeData] = useState({});


  const [recentDraftList, setRecentDraftList] = useState([]);
  const [announcementTitleList, setAnnouncementTitleList] = useState([]);

  // Get draft list functions are here ------------------
  const getDraftList = useCallback(() => {
    const formData = {
      path: recentDraftListPath,
      data: {
        "userId": user.user_id,
        "isDraft": "1"
      }
    }
    dispatch(ancemntSaveDataOne(formData))
  }, [])

  const handleSetValue = (value) => {
    const tempDiv = document.createElement("div");
    tempDiv.innerHTML = value;
    const plainText = tempDiv.textContent || tempDiv.innerText || "";
    setDescriptionCount(plainText.length);

    if (plainText.length < 250) {
      setValue(value)
    }
  }

  const handleAllowLike = (checked) => {
    setAnnTypeDataObj((pre) => ({
      ...pre,
      reactionAllowId: checked ? "1" : "0"
    }))
  }

  const handleAllowDisLike = (checked) => {
    setAnnTypeDataObj((pre) => ({
      ...pre,
      reactionDislikeId: checked ? "1" : "0"
    }))
  }

  const handleCommentId = (checked) => {
    setAnnTypeDataObj((pre) => ({
      ...pre,
      commentId: checked ? "1" : "0"
    }))
  }

  const handleRepliesId = (checked) => {
    setAnnTypeDataObj((pre) => ({
      ...pre,
      repliesId: checked ? "1" : "0"
    }))
  }

  const handleApprovalCmd = (checked) => {
    setAnnTypeDataObj((pre) => ({
      ...pre,
      approveComments: checked ? "1" : "0"
    }))
  }

  const handleAllowPushNotify = (checked) => {
    setAnnTypeDataObj((pre) => ({
      ...pre,
      allowPushNotify: checked ? "1" : "0"
    }))
  }

  const handlePinTopFeed = (checked) => {
    setAnnTypeDataObj((pre) => ({
      ...pre,
      pinTopFeed: checked ? "1" : "0"
    }))
  }

  const handleAnnouncementTitleId = (value) => {
    setAnnTypeDataObj((pre) => ({
      ...pre,
      announcementTitleId: value
    }))
  }

  

  const handleChangeTag = (selected) => {
    // Agar kuch select kiya hai to array me set karo, warna empty
    setSelectedOptions(selected || []);
    setSelectedTagEmp((pre) => ({
      ...pre,
      list: [...selectedTagEmp.list, selected]
    }))
  };

  const handleChangeTagGroup = (selected) => {
    // Agar kuch select kiya hai to array me set karo, warna empty
    setSelectedOptions([]);
    // setSelectedOptions(selected || []);
    setSelectedTagEmpGroup((pre) => ({
      ...pre,
      list: [...selectedTagEmpGroup.list, selected]
    }))
  };

  const handleRemoveTagEmp = (value) => {
    // setSelectedTagEmp((prev) => ({
    //   list: prev.list.filter((item) => item.value !== value),
    // }));

    setSelectedTagEmp((prev) => {
      const newList = prev.list.filter((item) => item.value !== value);

      // Agar list empty ho gayi, toh dropdown ka selectedOptions clear karo
      if (newList.length < 1) {
        setSelectedOptions([]);
      }

      return { list: newList };
    });

  };

  const handleAnnTypeInputChange = ({ target: { name, value } }) => {
    setAnnTypeDataObj((pre) => ({
      ...pre,
      [name]: value
    }))
  }


  const getTagEmpList = useCallback(() => {
    if (!user.user_id) return   // guard — don't call if userId missing

    const path1 = {
      path: announceEmpListPath,
      data: { userId: user.user_id }
    }
    const path2 = {
      path: announceEmpGroupPath,
      data: { userId: user.user_id }
    }

    dispatch(ancemntGetDataThird(path1))
    dispatch(ancemntGetDataFourth(path2))
    dispatch(ancemntGetDataOne(`${getDepartmentListPath}${user.user_id}`))
  }, [])

  useEffect(() => {
    getTagEmpList()
    getDraftList()
  }, [])

  const handleAnnTypeSubject = ({ target: { value } }) => {
    setAnnTypeSubject(value)
  }

  useEffect(() => {
    const container = containerRef.current;

    const handleScroll = () => {
      if (!container) return;

      const windscroll = container.scrollTop;
      const sections = container.querySelectorAll("section");

      sections.forEach((sec, i) => {
        if (sec.offsetTop <= windscroll + 50) {
          document
            .querySelectorAll("ul li a .step-num.active")
            .forEach((el) => el.classList.remove("active"));

          const li = document.querySelectorAll("ul li a .step-num")[i];
          if (li) li.classList.add("active");
        }
      });
    };

    container.addEventListener("scroll", handleScroll);
    handleScroll(); // run once on mount

    return () => container.removeEventListener("scroll", handleScroll);
  }, []);

  const notiHeader = [
    { id: 1, label: "Type", href: "type" },
    { id: 2, label: "Subject", href: "subject" },
    { id: 3, label: "Content", href: "content" },
    { id: 4, label: "Tags", href: "tags" },
    { id: 5, label: "Attach", href: "attach" },
    { id: 6, label: "Settings", href: "settings" },
  ];

  const editorModules = {
    toolbar: [
      ["bold", "italic", "underline"],
      ["link"],
      [{ list: "ordered" }, { list: "bullet" }],
      ["clean"],
    ],
  };

  const onDrop = useCallback((acceptedFiles) => {
    const newSize = acceptedFiles.reduce((acc, file) => acc + file.size, 0);

    // Check total size
    if (usedSize + newSize > MAX_SIZE) {
      alert("Total size 10MB se zyada nahi ho sakti!");
      return;
    }

    setFiles((prev) => [
      ...prev,
      ...acceptedFiles.map((file) =>
        Object.assign(file, { preview: URL.createObjectURL(file) })
      ),
    ]);
    setUsedSize((prev) => prev + newSize);
  }, [usedSize]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    // accept: {
    //   "image/*": [], // sirf images allow
    // },
    accept: {
      "application/*": [".pdf", ".doc", ".docx", ".xls", ".xlsx", ".csv"],
    },
    multiple: true,
    maxSize: 10 * 1024 * 1024, // 5MB
  });

  // 🔹 Remove function
  const removeFile = (name, size) => {
    setFiles((prev) => prev.filter((file) => file.name !== name));
    setUsedSize((prev) => prev - size);
  };

  const uploadEmpPhoto = async (e) => {
    const file = e.target.files[0]
    const base64File = await imageToBase64(file)
    const { name } = e.target

    // setAnnouncementCreate((pre) => ({
    //   ...pre,
    //   [name]: file,
    //   announceBnrPrev: base64File.base64
    // }))

    setAnnTypeDataObj((pre) => {
      const updated = {
        ...pre,
        [name]: file,
        announceBnrPrev: base64File.base64,
      };

      return updated;
    });
  }

  const browseTemplate = (e) => {

  }

  const useTemplate = (data) => {
    console.log("mera data", data)
  }

  const [announcementCreate, setAnnouncementCreate] = useState({
    userId: user.user_id,
    announcementTitleId: "",
    announceId: "",
    announceName: "",
    announceDesc: "",
    announceImage: null,
    announceIcon: "",
    isEnableFile: "1",
  })

  const handleAnnFileChange = async (e) => {
    const base64File = await imageToBase64(e.target.files[0])

    setAnnouncementCreate((pre) => ({
      ...pre,
      [e.target.name]: e.target.files[0],
      announceIcon: base64File.base64
    }))
  };

  const handleColorCode = (color) => {
    setColor(color)
    setColorError(false)
  }

  const handleAnnIsFileEnable = (checked) => {
    setAnnouncementCreate((pre) => ({
      ...pre,
      isEnableFile: checked ? "1" : "0"
    }))
  }

  const handleCreateAnnouncementType = ({ target: { name, value } }) => {
    setAnnouncementCreate((pre) => ({
      ...pre,
      [name]: value
    }))
  }

  const handleAnnouncementTitle = ({ target: { name, value } }) => {
    const title = announcementTitleList.filter((item) => item.announcementTitleId == value)[0].announcementTitleName
    console.log(title)
    setAnnouncementCreate((pre) => ({
      ...pre,
      [name]: value,
      announceName: title
    }))

    
  }

  const handleAnnTypeClicked = (data) => {
    setAnnTypeData(data)
  }

  const submitCreateAnnouncementType = (e) => {
    const form = e.currentTarget;
    e.preventDefault();
    e.stopPropagation();

    const formData = new FormData();

    formData.append("userId", announcementCreate.userId)
    formData.append("announcementTitleId", announcementCreate.announcementTitleId)
    formData.append("announceId", announcementCreate.announceId)
    formData.append("announceName", announcementCreate.announceName)
    formData.append("announceDesc", announcementCreate.announceDesc)
    formData.append("announceImage", announcementCreate.announceImage)
    formData.append("colorCode", color)
    formData.append("isEnableFile", announcementCreate.isEnableFile)

    if (form.checkValidity() === false) {
      setValidated(true);
      if (color == "") {
        setColorError(true)
      }
    } else {
      setColorError(false)
      const form_data = {
        path: isEditAnnType ? updateAnnouncementTypePath : createAnnouncementTypePath,
        data: formData
      }
      dispatch(ancemntSaveData(form_data))
    }
  }

  const handleEditAnnouncementType = (data) => {
    setAnnouncementCreate((pre) => ({
      ...pre,
      announcementTitleId: data.announcementTitleId,
      announceId: data.announceId,
      announceName: data.announceTypeName,
      announceDesc: data.announceDesc,
      announceImage: null,
      announceIcon: data.announceIcon,
      isEnableFile: data.isEnableFile,
    }))
    setColor(data.colorCode)
  }

  const handleAnnouncementTypeModal = () => {

    dispatch(getAnnouncementTitle(getAnnouncementTitlePath))

    setCreateAnnType(true)
  }

  const handleAnnouncementTypeModalFalse = () => {
    setAnnouncementCreate((pre) => ({
      ...pre,
      userId: user.user_id,
      announcementTitleId: "",
      announceId: "",
      announceName: "",
      announceDesc: "",
      announceImage: null,
      announceIcon: "",
      isEnableFile: "1",
    }))
    setColor("")
    setColorError(false)
    setCreateAnnType(false)
    setValidated(false);
  }

  // main form submit ----------------
  const submitCancel = () => {

  }

  const submitDraftOrPublish = (type) => {
    const formData = {
      path: saveAnnouncementPath,
      data: {
        userId: user.user_id,
        announceId: announcementType,
        subject: annTypeSubject,
        subjectFlag: annTypeDataObj.subjectFlag,
        bodyContent: value,
        tagPeoples: selectedTagEmp.list.map((item) => item.value).toString(),
        tagGroups: annTypeDataObj.tagGroups,
        announceBanner: annTypeDataObj.announceBanner,
        reactionAllowId: annTypeDataObj.reactionAllowId,
        reactionDislikeId: annTypeDataObj.reactionDislikeId,
        commentId: annTypeDataObj.commentId,
        repliesId: annTypeDataObj.repliesId,
        approveComments: annTypeDataObj.approveComments,
        allowPushNotify: annTypeDataObj.allowPushNotify,
        pinTopFeed: annTypeDataObj.pinTopFeed,
        allowPublishNowOrLater: annTypeDataObj.allowPublishNowOrLater,
        scheduleDate: annTypeDataObj.scheduleDate,
        scheduleTime: annTypeDataObj.scheduleTime,
        visiblityId: annTypeDataObj.visiblityId,
        departmentId: annTypeDataObj.departmentId,
        isSaveDraft: type,
        attachements: files,
        supportingFile: annTypeDataObj.announceBanner,
        announcementTitleId: annTypeDataObj.announcementTitleId,
      }
    }
    dispatch(ancemntSaveData(formData))
  }

  useEffect(() => {
    if (announceStore.ancemntSuccess) {
      toast.success(announceStore.ancemntMessage)
      dispatch(initAncemntState())
      setAnnouncementCreate((pre) => ({
        ...pre,
        userId: user.user_id,
        announcementTitleId: "",
        announceId: "",
        announceName: "",
        announceDesc: "",
        announceImage: null,
        announceIcon: "",
        isEnableFile: "1",
      }))
      setColor("")
      setColorError(false)
      setCreateAnnType(false)
      if (isEditAnnType) {
        setIsEditAnnTypeSuccess(true)
        setIsEditAnnType(false)
      }
      // --------------------------------------------------------
      setAnnouncementType("")
      setAnnTypeSubject("")
      setValue("")
      setSelectedTagEmp((pre) => ({
        list: []
      }))
      setFiles([])
      setAnnTypeDataObj((pre) => ({
        ...pre,
        userId: user.user_id,
        announcementTitleId: "",
        announceId: "",
        subject: "",
        subjectFlag: "",
        bodyContent: "",
        tagPeoples: [],
        tagGroups: "",
        announceBanner: "",
        announceBnrPrev: "",
        reactionAllowId: "",
        reactionDislikeId: "",
        commentId: "",
        repliesId: "",
        approveComments: "",
        allowPushNotify: "",
        pinTopFeed: "",
        allowPublishNowOrLater: "",
        scheduleDate: "",
        scheduleTime: "",
        visiblityId: "",
        departmentId: "",
        isSaveDraft: "",
        attachements: ""
      }))
    }

    if (announceStore.ancemntSuccessOne) {
      setRecentDraftList(announceStore.ancemntDataOne)
      dispatch(initAncemntState())
    }

    if (announceStore.ancemntError) {
      toast.error(announceStore.ancemntMessage)
      dispatch(initAncemntState())
      setAnnouncementCreate((pre) => ({
        ...pre,
        userId: user.user_id,
        announcementTitleId: "",
        announceId: "",
        announceName: "",
        announceDesc: "",
        announceImage: null,
        announceIcon: "",
        isEnableFile: "1",
      }))
      setColor("")
      setColorError(false)
      setCreateAnnType(false)
    }

    if (announceStore.ancemntGetThirdSuccess) {
      const newArr = announceStore.ancemntGetThirdData?.map((item) => {
        return { value: item.staffId, label: item.fullName }
      })
      setTaggedEmpList(newArr)
      dispatch(initAncemntState())
    }

    if (announceStore.ancemntGetFourthSuccess) {
      const newArr = announceStore.ancemntGetThirdData?.map((item) => {
        return { value: item.staffId, label: item.fullName }
      })
      setTaggedEmpGroupList([])
      // setTaggedEmpGroupList(announceStore.ancemntGetFourthData)
      dispatch(initAncemntState())
    }

    if (announceStore.ancemntGetOneSuccess) {
      setDepartmentList(announceStore.ancemntGetOneData)
      dispatch(initAncemntState())
    }

    if (announceStore.ancmtTitleSuccess) {
      setAnnouncementTitleList(announceStore.ancmtTitleData)
    }
  }, [announceStore])

  const customStyles = {
    menuPortal: (base) => ({
      ...base,
      zIndex: 1600,
      width: "340px",
    }),
    control: (provided, state) => ({
      ...provided,
      border: "1px solid gray",
      borderRadius: "12px !important",
      boxShadow: "none",
      backgroundColor: "transparent",
      color: "#fff"
    }),
    singleValue: (provided) => ({
      ...provided,
      color: "#fff",   // 👈 selected value text color
    }),
    input: (provided) => ({
      ...provided,
      color: "#fff",   // 👈 typing text color
    }),
    placeholder: (provided) => ({
      ...provided,
      color: "#aaa",   // 👈 placeholder text color
    }),
    option: (provided, state) => ({
      ...provided,
      backgroundColor: state.isFocused
        ? "gray"
        : state.isSelected
          ? "#90caf9"
          : "#1e1d2e",
      color: "#fff",
      cursor: "pointer",
    }),
    menu: (provided) => ({
      ...provided,
      backgroundColor: "#1e1d2e",
      color: "#fff"
    }),
  };

  const theme = themeStore.theme == "dark" ? customStyles : ""

  const goBack = () => {
    navigate("/notification")
  }

  return (
    <div className="add-notification-container">
      <div className="notification-header">
        <ul>
          {notiHeader.map((item) => (
            <li key={item.id}>
              <a href={`#${item.href}`}>
                <span className="step-num">{item.id}</span>
                <span>{item.label}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>

      {/* 👇 yahan pe already CSS me scroll diya hoga */}
      <div className="notification-left-content" ref={containerRef}>

        <section className="noti-widget-bg mb-3" id="type">

          <div className="d-flex align-items-center justify-content-between gap-2 mb-3">
            <div className="d-flex align-items-center gap-2 color-white">
              <ArrowLeftLong class_name={"color-white cursor-pointer"} onClick={goBack} /> Back
            </div>


            <button type="button" className="universal-btn border-radius-8px" onClick={handleAnnouncementTypeModal}>
              <FiPlus /> <span style={{ position: "relative", top: "1px" }}>Add Announcement Type</span>
            </button>
          </div>

          {/* <div className="noti-widget-bg mt-3 padding-2rem"> */}
          <AnnouncemntTemplate selectTemplate={useTemplate} />
          {/* 
          </div> */}

          {/* ------------------------------------------------ useTemplate*/}
          <AnnouncementType
            announcementType={announcementType}
            handleAnnouncementTitleId={handleAnnouncementTitleId} 
            setAnnouncementType={setAnnouncementType}
            setAnnouncementTypeIcon={setAnnouncementTypeIcon}
            handleAnnTypeClicked={handleAnnTypeClicked}
            setIsEditAnnType={setIsEditAnnType}
            setCreateAnnType={setCreateAnnType}
            handleEditAnnouncementType={handleEditAnnouncementType}
            isEditAnnTypeSuccess={isEditAnnTypeSuccess}
            setIsEditAnnTypeSuccess={setIsEditAnnTypeSuccess}
          />
        </section>

        <section className="noti-widget-bg mb-3" id="subject">
          {/* Section header */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
            <div style={{ width: 32, height: 32, borderRadius: '8px', background: 'linear-gradient(135deg,#8660F8,#c4b5fd)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ color: '#fff', fontSize: 15 }}>✏️</span>
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 600, color: 'var(--primary-text-color)' }}>Add Subject</h3>
              <p style={{ margin: 0, fontSize: '12px', color: 'var(--secondary-text-color)' }}>Enter a subject line for your announcement</p>
            </div>
          </div>

          {/* Subject input */}
          <div style={{ marginTop: '20px' }}>
            <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--secondary-text-color)', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: '8px' }}>
              Subject Line
            </label>
            <div style={{ position: 'relative' }}>
              <input
                name="annTypeSubject"
                value={annTypeSubject}
                onChange={handleAnnTypeSubject}
                className="universal-input"
                style={{ width: '100%', paddingLeft: '16px', paddingRight: '80px' }}
                placeholder="e.g. 🎉 Happy Diwali to all employees!"
              />
              {annTypeSubject && (
                <span style={{
                  position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)',
                  fontSize: '11px', color: annTypeSubject.length > 80 ? '#F87171' : '#4ADE80',
                  fontWeight: 600, background: 'var(--noti-widget-bg)',
                  padding: '2px 6px', borderRadius: '6px'
                }}>
                  {annTypeSubject.length}/100
                </span>
              )}
            </div>
          </div>

          {/* Checkboxes */}
          <div style={{ display: 'flex', gap: '12px', marginTop: '16px', flexWrap: 'wrap' }}>
            {[
              { name: 'subjectFlag', value: annTypeDataObj.subjectFlag, label: '⚡ Auto-generate subject based on type', onChange: handleAnnTypeInputChange },
              { name: 'markUrgent', value: '', label: '🚨 Mark as urgent', onChange: () => {} },
            ].map((item, i) => (
              <label key={i} style={{
                display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer',
                padding: '8px 14px', borderRadius: '8px',
                background: 'var(--noti-widget-bg)', border: '1px solid var(--noti-widget-border)',
                fontSize: '13px', color: 'var(--secondary-text-color)',
                transition: 'all 0.2s', userSelect: 'none'
              }}>
                <input
                  type="checkbox"
                  name={item.name}
                  value={item.value}
                  onChange={item.onChange}
                  style={{
                    width: '15px', height: '15px', minWidth: '15px',
                    accentColor: '#8660F8', cursor: 'pointer',
                    margin: 0
                  }}
                />
                {item.label}
              </label>
            ))}
          </div>
        </section>

        <section className="noti-widget-bg mb-3" id="content">
          {/* Section header */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ width: 32, height: 32, borderRadius: '8px', background: 'linear-gradient(135deg,#8660F8,#c4b5fd)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <span style={{ color: '#fff', fontSize: 14 }}>📝</span>
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 600, color: 'var(--primary-text-color)' }}>Body Content</h3>
                <p style={{ margin: 0, fontSize: '12px', color: 'var(--secondary-text-color)' }}>Create your announcement with rich formatting</p>
              </div>
            </div>
            <div style={{
              display: 'flex', alignItems: 'center', gap: '6px',
              padding: '4px 12px', borderRadius: '20px',
              background: descriptionCount > 200 ? '#EF444420' : descriptionCount > 100 ? '#EAB30820' : '#22C55E20',
              border: `1px solid ${descriptionCount > 200 ? '#EF444440' : descriptionCount > 100 ? '#EAB30840' : '#22C55E40'}`,
            }}>
              <span style={{ fontSize: '12px', fontWeight: 700, color: descriptionCount > 200 ? '#F87171' : descriptionCount > 100 ? '#FDE047' : '#4ADE80' }}>
                {descriptionCount}
              </span>
              <span style={{ fontSize: '12px', color: 'var(--secondary-text-color)' }}>/250</span>
            </div>
          </div>

          <ReactQuill
            theme="snow"
            value={value}
            onChange={handleSetValue}
            modules={editorModules}
            placeholder="Write your announcement content here..."
            className="color-white mt-4"
          />
        </section>

        <section className="noti-widget-bg mb-3" id="tags">
          {/* Section header */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
            <div style={{ width: 32, height: 32, borderRadius: '8px', background: 'linear-gradient(135deg,#3B82F6,#93C5FD)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ color: '#fff', fontSize: 14 }}>👥</span>
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 600, color: 'var(--primary-text-color)' }}>Tag People</h3>
              <p style={{ margin: 0, fontSize: '12px', color: 'var(--secondary-text-color)' }}>Mention specific employees or teams (optional)</p>
            </div>
          </div>

          <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--secondary-text-color)', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: '8px' }}>
            Tag Employees
          </label>
          <Select
            options={taggedEmpList}
            value={selectedOptions}
            onChange={handleChangeTag}
            placeholder="🔍 Search and mention employees..."
            classNamePrefix="custom"
            styles={theme}
          />

          {selectedTagEmp.list.length > 0 && (
            <div style={{ marginTop: '16px' }}>
              <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--secondary-text-color)', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: '10px' }}>
                Tagged People ({selectedTagEmp.list.length})
              </label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {selectedTagEmp.list?.map((item) => (
                  <button
                    type="button"
                    key={item.value}
                    onClick={() => handleRemoveTagEmp(item.value)}
                    style={{
                      display: 'flex', alignItems: 'center', gap: '6px',
                      padding: '5px 12px 5px 8px', borderRadius: '20px',
                      background: '#3B82F620', border: '1px solid #3B82F640',
                      color: '#93C5FD', fontSize: '13px', cursor: 'pointer',
                      transition: 'all 0.2s'
                    }}
                  >
                    <div style={{ width: 20, height: 20, borderRadius: '50%', background: '#3B82F640', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px', fontWeight: 700, color: '#93C5FD' }}>
                      {item.label?.charAt(0)?.toUpperCase()}
                    </div>
                    {item.label}
                    <RxCross2 style={{ fontSize: 12, color: '#60A5FA' }} />
                  </button>
                ))}
              </div>
            </div>
          )}

          {taggedEmpGroupList.length > 0 && (
            <div style={{ marginTop: '16px' }}>
              <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--secondary-text-color)', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: '10px' }}>
                Quick Tag Groups
              </label>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {taggedEmpGroupList?.map((item, i) => (
                  <button key={i} style={{ padding: '5px 14px', borderRadius: '20px', background: '#8660F820', border: '1px solid #8660F840', color: '#c4b5fd', fontSize: '13px', cursor: 'pointer' }}>
                    @everyone
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>

        <section className="noti-widget-bg mb-3" id="attach">
          {/* Section header */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
            <div style={{ width: 32, height: 32, borderRadius: '8px', background: 'linear-gradient(135deg,#22C55E,#86EFAC)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ color: '#fff', fontSize: 14 }}>📎</span>
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 600, color: 'var(--primary-text-color)' }}>Attachments</h3>
              <p style={{ margin: 0, fontSize: '12px', color: 'var(--secondary-text-color)' }}>Upload images, documents, or other files (optional)</p>
            </div>
            {files.length > 0 && (
              <span style={{ marginLeft: 'auto', padding: '3px 10px', borderRadius: '20px', background: '#22C55E20', border: '1px solid #22C55E40', fontSize: '12px', color: '#4ADE80', fontWeight: 600 }}>
                {files.length} file{files.length > 1 ? 's' : ''} added
              </span>
            )}
          </div>

          {/* Dropzone */}
          <div
            {...getRootProps()}
            style={{
              border: `2px dashed ${isDragActive ? '#8660F8' : 'var(--ann-item-border)'}`,
              borderRadius: '14px', padding: '40px 20px', textAlign: 'center',
              cursor: 'pointer', transition: 'all 0.2s',
              background: isDragActive ? '#8660F810' : 'var(--noti-widget-bg)',
            }}
          >
            <input {...getInputProps()} />
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px' }}>
              <div style={{ width: 56, height: 56, borderRadius: '14px', background: isDragActive ? '#8660F830' : '#8660F815', border: `1px solid ${isDragActive ? '#8660F860' : '#8660F830'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '26px' }}>
                <FaCloudUploadAlt style={{ color: isDragActive ? '#c4b5fd' : '#8660F8' }} />
              </div>
              <div>
                <p style={{ margin: 0, fontSize: '14px', fontWeight: 600, color: 'var(--primary-text-color)' }}>
                  {isDragActive ? 'Drop files here...' : 'Drag & drop files here'}
                </p>
                <p style={{ margin: '4px 0 0', fontSize: '12px', color: 'var(--secondary-text-color)' }}>
                  or <span style={{ color: '#8660F8', fontWeight: 600 }}>click to browse</span>
                </p>
              </div>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', justifyContent: 'center' }}>
                {['PDF', 'DOC', 'EXCEL', 'CSV'].map(t => (
                  <span key={t} style={{ padding: '2px 8px', borderRadius: '6px', background: 'var(--noti-widget-bg)', border: '1px solid var(--ann-item-border)', fontSize: '11px', color: 'var(--secondary-text-color)' }}>{t}</span>
                ))}
                <span style={{ padding: '2px 8px', borderRadius: '6px', background: '#EAB30815', border: '1px solid #EAB30830', fontSize: '11px', color: '#FDE047' }}>Max 10MB</span>
              </div>
            </div>
          </div>

          {/* File list */}
          {files.length > 0 && (
            <div style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {files.map((file) => {
                const fileURL = URL.createObjectURL(file)
                return (
                  <div key={file.name} style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    padding: '12px 14px', borderRadius: '10px',
                    background: '#22C55E10', border: '1px solid #22C55E25',
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{ width: 36, height: 36, borderRadius: '8px', background: '#22C55E20', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <FaImage style={{ color: '#4ADE80', fontSize: 16 }} />
                      </div>
                      <div>
                        <p style={{ margin: 0, fontSize: '13px', fontWeight: 600, color: 'var(--primary-text-color)' }}>{file.name}</p>
                        <p style={{ margin: 0, fontSize: '11px', color: 'var(--secondary-text-color)' }}>{(file.size / (1024 * 1024)).toFixed(2)} MB</p>
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <a href={fileURL} target="_blank" rel="noopener noreferrer" style={{ width: 32, height: 32, borderRadius: '8px', background: '#3B82F620', border: '1px solid #3B82F640', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <IoEyeOutline style={{ color: '#60A5FA', fontSize: 15 }} />
                      </a>
                      <button onClick={() => removeFile(file.name, file.size)} style={{ width: 32, height: 32, borderRadius: '8px', background: '#EF444420', border: '1px solid #EF444440', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                        <RiDeleteBinLine style={{ color: '#F87171', fontSize: 15 }} />
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}

          {/* Upload photo */}
          {annTypeData.isEnableFile === "1" && (
            <div style={{ marginTop: '16px', padding: '16px', borderRadius: '12px', background: '#9D7BFF10', border: '1px solid #9D7BFF25' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                <FaCamera style={{ color: '#9D7BFF', fontSize: 18 }} />
                <div>
                  <p style={{ margin: 0, fontSize: '13px', fontWeight: 600, color: 'var(--primary-text-color)' }}>Upload Photo</p>
                  <p style={{ margin: 0, fontSize: '11px', color: 'var(--secondary-text-color)' }}>For employee appreciation posts</p>
                </div>
              </div>
              <label htmlFor="up-photo" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '8px 18px', borderRadius: '8px', background: '#9D7BFF20', border: '1px solid #9D7BFF50', color: '#c4b5fd', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}>
                Select Photo
              </label>
              <input type="file" name="announceBanner" id="up-photo" onChange={uploadEmpPhoto} style={{ display: 'none' }} />
            </div>
          )}
        </section>

        <section id="settings" className="p-0">
          {/* Interaction Settings */}
          <div className="noti-widget-bg padding-2rem">
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
              <div style={{ width: 32, height: 32, borderRadius: '8px', background: 'linear-gradient(135deg,#F97316,#FDBA74)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <span style={{ color: '#fff', fontSize: 14 }}>⚙️</span>
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 600, color: 'var(--primary-text-color)' }}>Interaction Settings</h3>
                <p style={{ margin: 0, fontSize: '12px', color: 'var(--secondary-text-color)' }}>Configure how employees can interact</p>
              </div>
            </div>

            <p style={{ fontSize: '11px', fontWeight: 700, color: 'var(--secondary-text-color)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '12px' }}>Reactions</p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '20px' }}>
              {[
                { icon: <FaThumbsUp />, iconBg: '#22C55E20', iconColor: '#4ADE80', label: 'Allow Likes', sub: 'Let employees like this post', checked: annTypeDataObj.reactionAllowId === "1", onChange: handleAllowLike, name: 'reactionAllowId' },
                { icon: <AiFillDislike />, iconBg: '#EF444420', iconColor: '#F87171', label: 'Allow Dislikes', sub: 'Let employees dislike this post', checked: annTypeDataObj.reactionDislikeId === "1", onChange: handleAllowDisLike, name: 'reactionDislikeId' },
              ].map((item, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px', borderRadius: '12px', background: item.checked ? `${item.iconColor}10` : 'var(--noti-widget-bg)', border: `1px solid ${item.checked ? item.iconColor + '40' : 'var(--noti-widget-border)'}`, transition: 'all 0.2s' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{ width: 36, height: 36, borderRadius: '9px', background: item.iconBg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, color: item.iconColor }}>{item.icon}</div>
                    <div>
                      <p style={{ margin: 0, fontSize: '13px', fontWeight: 600, color: 'var(--primary-text-color)' }}>{item.label}</p>
                      <p style={{ margin: 0, fontSize: '11px', color: 'var(--secondary-text-color)' }}>{item.sub}</p>
                    </div>
                  </div>
                  <Switch name={item.name} checked={item.checked} onChange={(e) => item.onChange(e.target.checked)} inputProps={{ 'aria-label': 'controlled' }} />
                </div>
              ))}
            </div>

            <p style={{ fontSize: '11px', fontWeight: 700, color: 'var(--secondary-text-color)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '12px' }}>Comments & Replies</p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '20px' }}>
              {[
                { icon: <BsChatFill />, iconBg: '#3B82F620', iconColor: '#60A5FA', label: 'Allow Comments', sub: 'Let employees comment', checked: annTypeDataObj.commentId === "1", onChange: handleCommentId, name: 'commentId' },
                { icon: <FaReply />, iconBg: '#A855F720', iconColor: '#C084FC', label: 'Allow Replies', sub: 'Let employees reply', checked: annTypeDataObj.repliesId === "1", onChange: handleRepliesId, name: 'repliesId' },
              ].map((item, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px', borderRadius: '12px', background: item.checked ? `${item.iconColor}10` : 'var(--noti-widget-bg)', border: `1px solid ${item.checked ? item.iconColor + '40' : 'var(--noti-widget-border)'}`, transition: 'all 0.2s' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{ width: 36, height: 36, borderRadius: '9px', background: item.iconBg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, color: item.iconColor }}>{item.icon}</div>
                    <div>
                      <p style={{ margin: 0, fontSize: '13px', fontWeight: 600, color: 'var(--primary-text-color)' }}>{item.label}</p>
                      <p style={{ margin: 0, fontSize: '11px', color: 'var(--secondary-text-color)' }}>{item.sub}</p>
                    </div>
                  </div>
                  <Switch name={item.name} checked={item.checked} onChange={(e) => item.onChange(e.target.checked)} inputProps={{ 'aria-label': 'controlled' }} />
                </div>
              ))}
            </div>

            <p style={{ fontSize: '11px', fontWeight: 700, color: 'var(--secondary-text-color)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '12px' }}>Advanced</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {[
                { label: 'Require approval for comments', sub: 'Comments need approval before appearing', checked: annTypeDataObj.approveComments === "1", onChange: handleApprovalCmd, name: 'approveComments', color: '#EAB308' },
                { label: 'Send push notifications', sub: 'Notify all tagged employees immediately', checked: annTypeDataObj.allowPushNotify === "1", onChange: handleAllowPushNotify, name: 'allowPushNotify', color: '#8660F8' },
                { label: 'Pin to top of feed', sub: 'Keep this announcement at the top', checked: annTypeDataObj.pinTopFeed === "1", onChange: handlePinTopFeed, name: 'pinTopFeed', color: '#F97316' },
              ].map((item, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 14px', borderRadius: '10px', background: item.checked ? `${item.color}10` : 'var(--noti-widget-bg)', border: `1px solid ${item.checked ? item.color + '40' : 'var(--noti-widget-border)'}`, transition: 'all 0.2s' }}>
                  <div>
                    <p style={{ margin: 0, fontSize: '13px', fontWeight: 600, color: 'var(--primary-text-color)' }}>{item.label}</p>
                    <p style={{ margin: 0, fontSize: '11px', color: 'var(--secondary-text-color)' }}>{item.sub}</p>
                  </div>
                  <Switch name={item.name} checked={item.checked} onChange={(e) => item.onChange(e.target.checked)} inputProps={{ 'aria-label': 'controlled' }} />
                </div>
              ))}
            </div>
          </div>

          {/* Publishing Options */}
          <div className="noti-widget-bg mt-3 padding-2rem">
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
              <div style={{ width: 32, height: 32, borderRadius: '8px', background: 'linear-gradient(135deg,#8660F8,#c4b5fd)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <span style={{ color: '#fff', fontSize: 14 }}>🚀</span>
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 600, color: 'var(--primary-text-color)' }}>Publishing Options</h3>
                <p style={{ margin: 0, fontSize: '12px', color: 'var(--secondary-text-color)' }}>Choose when and how to publish</p>
              </div>
            </div>
            <Row>
              <Col sm="6">
                <p style={{ fontSize: '11px', fontWeight: 700, color: 'var(--secondary-text-color)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '12px' }}>Schedule</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {[{ label: '⚡ Publish Now', value: '1' }, { label: '🕐 Schedule for later', value: '2' }].map((opt) => (
                    <label key={opt.value} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 14px', borderRadius: '10px', background: annTypeDataObj.allowPublishNowOrLater === opt.value ? '#8660F815' : 'var(--noti-widget-bg)', border: `1px solid ${annTypeDataObj.allowPublishNowOrLater === opt.value ? '#8660F850' : 'var(--noti-widget-border)'}`, cursor: 'pointer', transition: 'all 0.2s' }}>
                      <input
                        type="radio"
                        name="allowPublishNowOrLater"
                        value={opt.value}
                        onChange={handleAnnTypeInputChange}
                        style={{ width: '15px', height: '15px', accentColor: '#8660F8', cursor: 'pointer', margin: 0, flexShrink: 0 }}
                      />
                      <span style={{ fontSize: '13px', color: 'var(--primary-text-color)', fontWeight: 500 }}>{opt.label}</span>
                    </label>
                  ))}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginTop: '14px' }}>
                  <div>
                    <label style={{ fontSize: '11px', fontWeight: 600, color: 'var(--secondary-text-color)', display: 'block', marginBottom: '6px' }}>DATE</label>
                    <Form.Control type="date" name="scheduleDate" value={annTypeDataObj.scheduleDate} onChange={handleAnnTypeInputChange} className="universal-input" />
                  </div>
                  <div>
                    <label style={{ fontSize: '11px', fontWeight: 600, color: 'var(--secondary-text-color)', display: 'block', marginBottom: '6px' }}>TIME</label>
                    <Form.Control type="time" name="scheduleTime" value={annTypeDataObj.scheduleTime} onChange={handleAnnTypeInputChange} className="universal-input" />
                  </div>
                </div>
              </Col>
              <Col sm="6">
                <p style={{ fontSize: '11px', fontWeight: 700, color: 'var(--secondary-text-color)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '12px' }}>Visibility</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {[{ label: '🌐 Everyone in company', value: '1' }, { label: '🏢 Specific Departments', value: '2' }, { label: '👥 Only Tagged people', value: '3' }].map((opt) => (
                    <label key={opt.value} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 14px', borderRadius: '10px', background: annTypeDataObj.visiblityId === opt.value ? '#8660F815' : 'var(--noti-widget-bg)', border: `1px solid ${annTypeDataObj.visiblityId === opt.value ? '#8660F850' : 'var(--noti-widget-border)'}`, cursor: 'pointer', transition: 'all 0.2s' }}>
                      <input
                        type="radio"
                        name="visiblityId"
                        value={opt.value}
                        onChange={handleAnnTypeInputChange}
                        style={{ width: '15px', height: '15px', accentColor: '#8660F8', cursor: 'pointer', margin: 0, flexShrink: 0 }}
                      />
                      <span style={{ fontSize: '13px', color: 'var(--primary-text-color)', fontWeight: 500 }}>{opt.label}</span>
                    </label>
                  ))}
                </div>
                <div style={{ marginTop: '14px' }}>
                  <label style={{ fontSize: '11px', fontWeight: 600, color: 'var(--secondary-text-color)', display: 'block', marginBottom: '6px' }}>DEPARTMENT</label>
                  <Form.Select className="universal-input" name="departmentId" value={annTypeDataObj.departmentId} onChange={handleAnnTypeInputChange}>
                    <option value="">All Departments</option>
                    {departmentList?.map((item) => (
                      <option key={item.departmentId} value={item.departmentId}>{item.department_name}</option>
                    ))}
                  </Form.Select>
                </div>
              </Col>
            </Row>
          </div>

          {recentDraftList?.length > 0 && (
            <div className="noti-widget-bg mt-3 padding-2rem">
              {/* Header */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
                <div style={{ width: 32, height: 32, borderRadius: '8px', background: 'linear-gradient(135deg,#EAB308,#FDE047)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <span style={{ color: '#fff', fontSize: 14 }}>📋</span>
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 600, color: 'var(--primary-text-color)' }}>Recent Drafts</h3>
                  <p style={{ margin: 0, fontSize: '12px', color: 'var(--secondary-text-color)' }}>Continue where you left off</p>
                </div>
                <span style={{ marginLeft: 'auto', padding: '3px 12px', borderRadius: '20px', background: '#EAB30820', border: '1px solid #EAB30840', fontSize: '12px', color: '#FDE047', fontWeight: 600 }}>
                  {recentDraftList.length} record{recentDraftList.length > 1 ? 's' : ''}
                </span>
              </div>

              <Row>
                {recentDraftList?.map((item) => {
                  // ── derive display values from actual API fields ──
                  const typeName    = item.announceTypeName || item.titleName || 'General'
                  const typeIcon    = item.announceTypeIcon || null
                  const subject     = item.subject || 'Untitled'
                  const body        = item.bodyContent || ''
                  const isDraft     = item.is_draft === 2 || item.is_draft === "2"
                  const hasSchedule = item.schedule_date && item.schedule_date !== ""
                  const attachCount = Array.isArray(item.attachments) ? item.attachments.length : 0

                  // badge color per titleName
                  const BADGE_COLORS = {
                    'Birthdays':   { bg: '#EC489920', border: '#EC489940', text: '#F9A8D4' },
                    'Festival':    { bg: '#F9731620', border: '#F9731640', text: '#FDBA74' },
                    'Anniversary': { bg: '#A855F720', border: '#A855F740', text: '#C084FC' },
                    'Onboarding':  { bg: '#22C55E20', border: '#22C55E40', text: '#86EFAC' },
                    'Sales':       { bg: '#3B82F620', border: '#3B82F640', text: '#93C5FD' },
                  }
                  const badge = BADGE_COLORS[typeName] || { bg: '#8660F820', border: '#8660F840', text: '#c4b5fd' }

                  return (
                    <Col sm="4" className="p-1" key={item.id}>
                      <div
                        style={{
                          padding: '14px', borderRadius: '12px', minHeight: '210px',
                          background: 'var(--noti-widget-bg)',
                          border: `1px solid ${isDraft ? '#EAB30840' : 'var(--noti-widget-border)'}`,
                          display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
                          cursor: 'pointer', transition: 'all 0.2s', position: 'relative', overflow: 'hidden'
                        }}
                        onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 6px 20px rgba(0,0,0,0.15)' }}
                        onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none' }}
                      >
                        {/* Top row — icon + status badge */}
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
                          <div style={{ width: 34, height: 34, borderRadius: '8px', background: badge.bg, border: `1px solid ${badge.border}`, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', flexShrink: 0 }}>
                            {typeIcon
                              ? <img src={typeIcon} style={{ width: 22, height: 22, objectFit: 'contain' }} alt="" onError={e => { e.target.style.display = 'none' }} />
                              : <span style={{ fontSize: 16 }}>📝</span>
                            }
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                            {isDraft && (
                              <span style={{ padding: '2px 7px', borderRadius: '6px', background: '#EAB30820', border: '1px solid #EAB30840', fontSize: '10px', color: '#FDE047', fontWeight: 700, letterSpacing: '0.04em' }}>
                                DRAFT
                              </span>
                            )}
                            {hasSchedule && (
                              <span style={{ padding: '2px 7px', borderRadius: '6px', background: '#8660F820', border: '1px solid #8660F840', fontSize: '10px', color: '#c4b5fd', fontWeight: 600 }}>
                                🕐 {item.schedule_date}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Subject */}
                        <p style={{ margin: '0 0 5px', fontSize: '13px', fontWeight: 700, color: 'var(--primary-text-color)', lineHeight: 1.4, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 1, WebkitBoxOrient: 'vertical' }}>
                          {subject}
                        </p>

                        {/* Body preview */}
                        <p style={{ margin: '0 0 10px', fontSize: '11px', color: 'var(--secondary-text-color)', lineHeight: 1.5, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', flex: 1 }}
                          dangerouslySetInnerHTML={{ __html: body || '<em>No content</em>' }}
                        />

                        {/* Meta row — attachments count */}
                        {attachCount > 0 && (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '8px' }}>
                            <span style={{ fontSize: '11px', color: 'var(--secondary-text-color)' }}>📎 {attachCount} attachment{attachCount > 1 ? 's' : ''}</span>
                          </div>
                        )}

                        {/* Bottom row — type badge + edit button */}
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                          <span style={{ padding: '3px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: 600, background: badge.bg, border: `1px solid ${badge.border}`, color: badge.text, maxWidth: '130px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {typeName}
                          </span>
                          <button
                            title="Continue editing this draft"
                            onClick={() => {
                              setAnnTypeSubject(item.subject || '')
                              setValue(item.bodyContent || '')
                              if (item.announceTypeId) setAnnouncementType(item.announceTypeId)
                            }}
                            style={{ width: 30, height: 30, borderRadius: '8px', background: '#8660F820', border: '1px solid #8660F840', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                          >
                            <PiPencilSimpleLine style={{ color: '#c4b5fd', fontSize: 14 }} />
                          </button>
                        </div>
                      </div>
                    </Col>
                  )
                })}
              </Row>
            </div>
          )}

          {/* Bottom action bar */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 20px', borderRadius: '14px', background: 'var(--noti-widget-bg)', border: '1px solid var(--noti-widget-border)', marginTop: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: 'var(--secondary-text-color)' }}>
              <FaSave style={{ color: '#4ADE80' }} />
              <span>Auto saved 2 minutes ago</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <button type="button" onClick={submitCancel} style={{ padding: '9px 20px', borderRadius: '8px', background: 'transparent', border: '1px solid var(--ann-item-border)', color: 'var(--secondary-text-color)', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}>
                Cancel
              </button>
              <button type="button" onClick={() => submitDraftOrPublish("1")} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '9px 20px', borderRadius: '8px', background: '#EAB30820', border: '1px solid #EAB30840', color: '#FDE047', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}>
                <FaFileLines /> Save as Draft
              </button>
              <button type="button" onClick={() => submitDraftOrPublish("2")} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '9px 24px', borderRadius: '8px', background: 'linear-gradient(135deg,#8660F8,#c4b5fd)', border: 'none', color: '#fff', fontSize: '13px', fontWeight: 700, cursor: 'pointer', boxShadow: '0 4px 14px #8660F840' }}>
                <GrSend /> Publish Announcement
              </button>
            </div>
          </div>
        </section>
      </div>

      <div className="notification-right-content">
        <LivePreview
          icon={announcementTypeIcon}
          annTypeData={annTypeData}
          subject={annTypeSubject}
          anntypeDes={value}
          selectedTagEmp={selectedTagEmp.list}
          banner={annTypeDataObj.announceBnrPrev}
          reactionAllowId={annTypeDataObj.reactionAllowId}
          reactionDislikeId={annTypeDataObj.reactionDislikeId}
          commentId={annTypeDataObj.commentId}
          repliesId={annTypeDataObj.repliesId}
          approveComments={annTypeDataObj.approveComments}
        />
        <QuickStatus selectedTagEmp={selectedTagEmp.list.length} descriptionCount={descriptionCount} attachmentsCount={files.length} />
      </div>

      <Dialog
        fullWidth={true}
        maxWidth={"sm"}
        open={createAnnType}
        onClose={handleAnnouncementTypeModalFalse}
        className="dark-bg-color"
      >

        <Form noValidate validated={validated} onSubmit={submitCreateAnnouncementType} enctype="multipart/form-data">
          <DialogTitle className="dialog-title">
            <div className="dialog-title-icon">
              <span className="close-icon" onClick={handleAnnouncementTypeModalFalse}>
                X
              </span>
              <span className="title">
                {isEditAnnType ? "Update Announcement" : "Create Announcement"}
              </span>
            </div>
            <button
              className="universal-btn"
              style={{ padding: "0 15px", borderRadius: "8px", fontSize: "15px" }}
              type="submit"
            >
              {isEditAnnType ? "Update" : "Create"}
            </button>
          </DialogTitle>
          <DialogContent>

            <Row className="mt-3">

              <Col sm="12" className="flex-column color-white mt-3">
                <Form.Group>
                  <Form.Label className="color-white">Announcment Title</Form.Label>
                  <Form.Select
                    name={"announcementTitleId"}
                    value={announcementCreate.announcementTitleId}
                    onChange={handleAnnouncementTitle}
                    className="universal-input"
                    required
                  >
                    <option value={""}>Select Announcement Title</option>
                    {
                      announcementTitleList.map(list => {
                        return <option value={list.announcementTitleId} key={list.announcementTitleId}>
                          {
                            list.announcementTitleName
                          }
                        </option>
                      })
                    }
                  </Form.Select>
                  <Form.Control.Feedback type="invalid">
                    Announcement type is requird
                  </Form.Control.Feedback>
                </Form.Group>
              </Col>


              <Col sm="12" className="flex-column color-white mt-3">
                <Form.Group>
                  <Form.Label className="color-white">Announcment Type</Form.Label>
                  <Form.Control
                    name={"announceName"}
                    value={announcementCreate.announceName}
                    placeholder={"Enter Announcment Type here"}
                    onChange={handleCreateAnnouncementType}
                    className="universal-input"
                    readOnly
                    required
                  />

                  <Form.Control.Feedback type="invalid">
                    Announcement type is requird
                  </Form.Control.Feedback>
                </Form.Group>
              </Col>

              <Col sm="12" className="flex-column color-white mt-3">
                <Form.Group>
                  <Form.Label className="color-white">Announcment Description</Form.Label>
                  <Form.Control
                    name={"announceDesc"}
                    value={announcementCreate.announceDesc}
                    placeholder={"Enter asserts id here"}
                    onChange={handleCreateAnnouncementType}
                    className="universal-input"
                    required
                  />
                  <Form.Control.Feedback type="invalid">
                    Announcement description is requird
                  </Form.Control.Feedback>
                </Form.Group>
              </Col>

              <Col sm="12" className="flex-column color-white mt-3">
                <Form.Group>
                  <Form.Label className="color-white">Upload File</Form.Label>
                  <Form.Control
                    type="file"
                    name={"announceImage"}
                    onChange={handleAnnFileChange}
                    className="universal-input"
                    required={isEditAnnType ? false : true}
                  />
                  <Form.Control.Feedback type="invalid">
                    Announcement image is requird
                  </Form.Control.Feedback>
                </Form.Group>

                {
                  announcementCreate.announceIcon ? <img src={announcementCreate.announceIcon} width={"150px"} height={"150px"} /> : null
                }
              </Col>

              <Col sm="12" className="flex-column color-white mt-3">
                <Form.Group>
                  <Form.Label className="color-white">Color Code</Form.Label>
                  <HexColorPicker color={color} onChange={handleColorCode} style={{ width: "100%", height: "200px" }} />
                  {
                    colorError ? <span style={{ color: "red" }} className="font-13">
                      Color code is requird
                    </span> : null
                  }

                </Form.Group>
              </Col>

              <Col sm="12" className="mt-2">
                <Form.Group>
                  <Form.Label className="color-white">If you want Enable Photo?</Form.Label>
                  <Switch
                    name="isEnableFile"
                    checked={announcementCreate.isEnableFile === "1"} // string ko boolean banaya
                    onChange={(event) => handleAnnIsFileEnable(event.target.checked)}
                    inputProps={{ "aria-label": "controlled" }}
                  />
                </Form.Group>
              </Col>
            </Row>
          </DialogContent>
        </Form>
      </Dialog>

      <ToastContainer
        position="top-right"
        autoClose={2000}
        className="toast-custom"
      />
    </div>
  );
};

export default AddNotification;