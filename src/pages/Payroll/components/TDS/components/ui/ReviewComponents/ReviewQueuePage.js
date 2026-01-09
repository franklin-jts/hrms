import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import SlabWiseTds from './SlabWiseTds'; // Import your component
import { getReviwQueueDeshboard } from '../../../../../../../redux/slices/tdsSlice'; // Import your Thunk

const ReviewPage = () => {
    const dispatch = useDispatch();

    // 1. Get Data from Redux Store
    // Ensure 'tds' matches the name in your store configuration
    // Ensure 'reviewDashboardData' matches what you named the state in your slice
    const { 
        reviewDashboardData, 
        reviewDashboardLoading, 
        reviewDashboardError 
    } = useSelector((state) => state.tds);

    // 2. Fetch Data on Mount
    useEffect(() => {
        // Retrieve the employee data saved from the previous page
        const storedUser = JSON.parse(localStorage.getItem("tdsUser") || "{}");
        
        // Handle different ID field names (staffId, id, or employeeId)
        const staffId = storedUser.staffId || storedUser.id || storedUser.employeeId;

        console.log("🚀 Initializing Review Page for Staff ID:", staffId);

        if (staffId) {
            dispatch(getReviwQueueDeshboard({
                path: "/tds/dashboard/review-queue", // ⚠️ REPLACE with your actual API endpoint path
                data: {
                    staff_id: staffId,
                    financial_year: "2025-2026" // Or get from localStorage/State
                }
            }));
        } else {
            console.error("❌ No Staff ID found. Please navigate from the main dashboard.");
        }
    }, [dispatch]);

    // 3. Render the SlabWiseTds component with the data
    return (
        <div className="p-4">
            {/* Optional: Add a Back button here */}
            
            <SlabWiseTds 
                tdsCalculation={reviewDashboardData} 
                loading={reviewDashboardLoading} 
                error={reviewDashboardError}
                regimeType="new" 
            />
        </div>
    );
};

export default ReviewPage;