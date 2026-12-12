import React, { useState, useEffect, useMemo } from 'react';
import { Search, Calendar, MessageCircle, Filter, Clock } from 'lucide-react';
import DashboardLayout from '../../DashboardLayout';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { SERVER_URL } from '../../../../config/config';

const ConsultantFinder = () => {
  const navigate = useNavigate();
  const [consultants, setConsultants] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedLanguage, setSelectedLanguage] = useState('');
  const [selectedSpecialty, setSelectedSpecialty] = useState('');
  const [selectedLocation, setSelectedLocation] = useState('');
  
  // Dynamic filter options extracted from consultants data
  const [categories, setCategories] = useState([]);
  const [languages, setLanguages] = useState([]);
  const [locations, setLocations] = useState([]);
  
  // Store availability for each consultant
  const [consultantAvailabilities, setConsultantAvailabilities] = useState({});

  // ✅ Fetch all consultants once
  const fetchConsultants = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${SERVER_URL}/api/user/getConsultants`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });

      console.log("Fetched consultants:", res.data);
      if (res.data.success) {
        const data = res.data.data || [];
        setConsultants(data);
        
        // Extract filter options from consultants data
        extractFilterOptions(data);
        
        // Fetch availability for each consultant
        fetchAllConsultantsAvailability(data);
      } else {
        setConsultants([]);
      }
    } catch (error) {
      console.error("Error fetching consultants:", error);
      setConsultants([]);
    } finally {
      setLoading(false);
    }
  };

  // ✅ Extract filter options from consultants data
  const extractFilterOptions = (consultantsData) => {
    const languageSet = new Set();
    const locationSet = new Set();

    consultantsData.forEach(consultant => {
      // Extract languages
      if (consultant.languages) {
        consultant.languages.split(',').forEach(lang => {
          const trimmedLang = lang.trim();
          if (trimmedLang) languageSet.add(trimmedLang);
        });
      }

      // Extract locations
      if (consultant.location) {
        locationSet.add(consultant.location.trim());
      }
    });

    // ✅ Set fixed specializations as requested
    setCategories(['Nutritionist', 'Geneticist']);
    setLanguages(Array.from(languageSet).sort());
    setLocations(Array.from(locationSet).sort());
  };

  // ✅ Fetch availability for all consultants
  const fetchAllConsultantsAvailability = async (consultantsData) => {
    const availabilityMap = {};
    
    // Create an array of promises for each consultant
    const promises = consultantsData.map(async (consultant) => {
      try {
        const res = await axios.get(
          `${SERVER_URL}/api/user/getConsultantAvailabilityById/${consultant.id || consultant._id}`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          }
        );
        
        if (res.data.success) {
          const availableDates = res.data.data || [];
          availabilityMap[consultant.id || consultant._id] = availableDates;
        }
      } catch (error) {
        console.error(`Error fetching availability for consultant ${consultant.id}:`, error);
        availabilityMap[consultant.id || consultant._id] = [];
      }
    });
    
    // Wait for all requests to complete
    await Promise.all(promises);
    setConsultantAvailabilities(availabilityMap);
  };

  // ✅ Calculate if consultant has slots in next 7 days
  const hasSlotsInNextWeek = (consultantId) => {
    const availability = consultantAvailabilities[consultantId];
    if (!availability || !Array.isArray(availability)) return false;
    
    const today = new Date();
    const nextWeek = new Date();
    nextWeek.setDate(today.getDate() + 7);
    
    // Check if any date within next 7 days has slots
    return availability.some(date => {
      const slotDate = new Date(date.date);
      return slotDate >= today && slotDate <= nextWeek && date.slots > 0;
    });
  };

  // ✅ Get total available slots in next week
  const getTotalSlotsInNextWeek = (consultantId) => {
    const availability = consultantAvailabilities[consultantId];
    if (!availability || !Array.isArray(availability)) return 0;
    
    const today = new Date();
    const nextWeek = new Date();
    nextWeek.setDate(today.getDate() + 7);
    
    return availability.reduce((total, date) => {
      const slotDate = new Date(date.date);
      if (slotDate >= today && slotDate <= nextWeek) {
        return total + (date.slots || 0);
      }
      return total;
    }, 0);
  };

  // ✅ Get next available date
  const getNextAvailableDate = (consultantId) => {
    const availability = consultantAvailabilities[consultantId];
    if (!availability || !Array.isArray(availability)) return null;
    
    const today = new Date();
    const sortedDates = availability
      .filter(date => date.slots > 0)
      .map(date => new Date(date.date))
      .filter(date => date >= today)
      .sort((a, b) => a - b);
    
    return sortedDates.length > 0 ? sortedDates[0] : null;
  };

  // ✅ Format date for display
  const formatDateDisplay = (date) => {
    if (!date) return 'No availability';
    
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === tomorrow.toDateString()) {
      return 'Tomorrow';
    } else {
      const options = { weekday: 'short', month: 'short', day: 'numeric' };
      return date.toLocaleDateString('en-US', options);
    }
  };

  // ✅ Apply filters client-side
  const filteredConsultants = useMemo(() => {
    if (!consultants.length) return [];

    return consultants.filter(consultant => {
      // Filter by search term
      if (searchTerm.trim()) {
        const searchLower = searchTerm.toLowerCase();
        const matchesSearch = 
          (consultant.full_name?.toLowerCase().includes(searchLower)) ||
          (consultant.specialization?.toLowerCase().includes(searchLower)) ||
          (consultant.languages?.toLowerCase().includes(searchLower)) ||
          (consultant.experience?.toLowerCase().includes(searchLower)) ||
          (consultant.location?.toLowerCase().includes(searchLower)) ||
          (consultant.category?.toLowerCase().includes(searchLower));
        
        if (!matchesSearch) return false;
      }

      // Filter by specialty - only match if consultant's specialization is one of the selected ones
      if (selectedSpecialty) {
        const consultantSpecialty =  consultant.category;
        if (consultantSpecialty !== selectedSpecialty) {
          return false;
        }
      }

      // Filter by language
      if (selectedLanguage) {
        if (!consultant.languages) return false;
        
        const consultantLanguages = consultant.languages
          .split(',')
          .map(lang => lang.trim().toLowerCase());
        
        if (!consultantLanguages.includes(selectedLanguage.toLowerCase())) {
          return false;
        }
      }

      // Filter by location
      if (selectedLocation) {
        if (consultant.location !== selectedLocation) return false;
      }

      return true;
    });
  }, [consultants, searchTerm, selectedSpecialty, selectedLanguage, selectedLocation]);

  // ✅ Initial data fetch
  useEffect(() => {
    fetchConsultants();
  }, []);

  // ✅ Skeleton Loader
  const ConsultantSkeleton = () => (
    <div className="bg-gradient-to-r from-[#0040AB] to-[#5CB2FE] rounded-2xl pt-[3px] animate-pulse">
      <div className="bg-white rounded-2xl p-3">
        <div className="flex items-start gap-4 mb-4">
          <div className="w-16 h-16 rounded-full bg-gray-200" />
          <div className="flex-1 space-y-2">
            <div className="h-4 bg-gray-200 rounded w-2/3"></div>
            <div className="h-3 bg-gray-200 rounded w-1/2"></div>
            <div className="flex flex-wrap gap-2 mt-3">
              <div className="w-12 h-5 bg-gray-200 rounded-full"></div>
              <div className="w-12 h-5 bg-gray-200 rounded-full"></div>
              <div className="w-16 h-5 bg-gray-200 rounded-full"></div>
            </div>
            <div className="h-3 bg-gray-200 rounded w-3/4 mt-3"></div>
          </div>
        </div>

        <div className="flex items-center justify-between mt-4">
          <div className="flex items-center gap-1">
            <div className="w-4 h-4 bg-gray-200 rounded"></div>
            <div className="h-3 bg-gray-200 rounded w-6"></div>
          </div>
          <div className="flex gap-2">
            <div className="w-20 h-8 bg-gray-200 rounded-xl"></div>
            <div className="w-20 h-8 bg-gray-200 rounded-xl"></div>
          </div>
        </div>
      </div>
    </div>
  );

  // ✅ Handle clear all filters
  const handleClearFilters = () => {
    setSelectedLanguage('');
    setSelectedSpecialty('');
    setSelectedLocation('');
    setSearchTerm('');
  };

  // ✅ Count active filters
  const activeFilterCount = [
    selectedSpecialty,
    selectedLanguage, 
    selectedLocation,
    searchTerm
  ].filter(Boolean).length;

  return (
    <DashboardLayout>
      <div className="min-h-screen bg-[#edf3ff] p-6 text-black">
        <div className="max-w-5xl mx-auto relative">
          {/* Chat Icon */}
          <div
            onClick={() => navigate("/consultation-chat")}
            className="absolute -top-1 right-1 cursor-pointer"
          >
            <div className="relative">
              <MessageCircle className="w-6 h-6 text-blue-500" />
              <span className="absolute -top-1 -right-1 bg-[#DA0000] text-white text-[11px] rounded-full w-4 h-4 flex items-center justify-center">
                0
              </span>
            </div>
          </div>

          {/* Header */}
          <div className="flex justify-between mb-8">
            <div>
              <p className="text-2xl font-semibold mb-1">Find A Consultant</p>
              <p className="text-black/50 font-medium">Grab some time with us for an appointment</p>
            </div>
          </div>

          {/* 🔍 Search & Filters Section */}
          <div className="bg-white rounded-2xl p-[20px] border-[1.5px] border-[#A2A2A2] mb-6">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              
              {/* 🔎 Search Input */}
              <div className="relative flex-1 min-w-[250px]">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search by name, specialty, location..."
                  className="w-full bg-[#F9FAFB] pl-10 pr-4 py-2 border-[1.5px] border-[#A2A2A2] rounded-2xl focus:outline-none text-sm"
                />
              </div>

              {/* 🧬 Specialty Filter - Only Nutritionist and Geneticist */}
              <div className="relative min-w-[150px]">
                <select
                  value={selectedSpecialty}
                  onChange={(e) => setSelectedSpecialty(e.target.value)}
                  className="w-full bg-[#F9FAFB] px-4 py-2 border-[1.5px] border-[#A2A2A2] rounded-2xl focus:outline-none text-sm text-gray-700 appearance-none"
                >
                  <option value="">All Specialties</option>
                  {categories.map((category, index) => (
                    <option key={index} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
                <div className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
                  <Filter className="w-3 h-3 text-gray-400" />
                </div>
              </div>

              {/* 🌐 Language Filter */}
              <div className="relative min-w-[130px]">
                <select
                  value={selectedLanguage}
                  onChange={(e) => setSelectedLanguage(e.target.value)}
                  className="w-full bg-[#F9FAFB] px-4 py-2 border-[1.5px] border-[#A2A2A2] rounded-2xl focus:outline-none text-sm text-gray-700 appearance-none"
                >
                  <option value="">All Languages</option>
                  {languages.map((language, index) => (
                    <option key={index} value={language}>
                      {language}
                    </option>
                  ))}
                </select>
                <div className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
                  <Filter className="w-3 h-3 text-gray-400" />
                </div>
              </div>

              {/* 📍 Location Filter */}
              <div className="relative min-w-[150px]">
                <select
                  value={selectedLocation}
                  onChange={(e) => setSelectedLocation(e.target.value)}
                  className="w-full bg-[#F9FAFB] px-4 py-2 border-[1.5px] border-[#A2A2A2] rounded-2xl focus:outline-none text-sm text-gray-700 appearance-none"
                >
                  <option value="">All Locations</option>
                  {locations.map((location, index) => (
                    <option key={index} value={location}>
                      {location}
                    </option>
                  ))}
                </select>
                <div className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
                  <Filter className="w-3 h-3 text-gray-400" />
                </div>
              </div>

              {/* 🔘 Clear Filters Button */}
              {activeFilterCount > 0 && (
                <button
                  onClick={handleClearFilters}
                  className="bg-gradient-to-r from-gray-400 to-gray-600 text-white px-4 py-2 rounded-2xl font-medium hover:opacity-90 transition text-sm min-w-[100px]"
                >
                  Clear ({activeFilterCount})
                </button>
              )}
            </div>

            {/* Info Row & Active Filters */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
              <p className="text-black/50 text-sm font-medium">
                Showing {filteredConsultants.length} of {consultants.length} consultants
              </p>
              
              {/* Active Filters Display */}
              {activeFilterCount > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs text-gray-500 font-medium">Active filters:</span>
                  <div className="flex flex-wrap gap-2">
                    {selectedSpecialty && (
                      <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium flex items-center gap-1">
                        Specialty: {selectedSpecialty}
                        <button 
                          onClick={() => setSelectedSpecialty('')}
                          className="text-blue-600 hover:text-blue-800"
                        >
                          ×
                        </button>
                      </span>
                    )}
                    {selectedLanguage && (
                      <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium flex items-center gap-1">
                        Language: {selectedLanguage}
                        <button 
                          onClick={() => setSelectedLanguage('')}
                          className="text-green-600 hover:text-green-800"
                        >
                          ×
                        </button>
                      </span>
                    )}
                    {selectedLocation && (
                      <span className="px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-xs font-medium flex items-center gap-1">
                        Location: {selectedLocation}
                        <button 
                          onClick={() => setSelectedLocation('')}
                          className="text-purple-600 hover:text-purple-800"
                        >
                          ×
                        </button>
                      </span>
                    )}
                    {searchTerm && (
                      <span className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs font-medium flex items-center gap-1">
                        Search: "{searchTerm}"
                        <button 
                          onClick={() => setSearchTerm('')}
                          className="text-yellow-600 hover:text-yellow-800"
                        >
                          ×
                        </button>
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Consultant Cards or Skeletons */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {Array.from({ length: 6 }).map((_, idx) => (
                <ConsultantSkeleton key={idx} />
              ))}
            </div>
          ) : filteredConsultants.length === 0 ? (
            <div className="bg-white rounded-2xl p-8 text-center border-[1.5px] border-[#A2A2A2]">
              <div className="text-gray-400 mb-4">
                <Search className="w-16 h-16 mx-auto mb-3" />
                <p className="text-lg font-medium mb-2">No consultants found</p>
                <p className="text-gray-500 mb-4">
                  {consultants.length > 0 
                    ? "Try adjusting your filters or search term"
                    : "No consultants available at the moment"}
                </p>
                {activeFilterCount > 0 && (
                  <button
                    onClick={handleClearFilters}
                    className="bg-gradient-to-r from-[#DA0000] to-[#0062B9] text-white px-6 py-2 rounded-2xl font-medium hover:opacity-90 transition"
                  >
                    Clear Filters & Show All
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredConsultants.map((consultant) => {
                const hasSlots = hasSlotsInNextWeek(consultant.id || consultant._id);
                const totalSlots = getTotalSlotsInNextWeek(consultant.id || consultant._id);
                const nextDate = getNextAvailableDate(consultant.id || consultant._id);
                
                return (
                  <div
                    key={consultant.id || consultant._id}
                    className="bg-gradient-to-r from-[#0040AB] to-[#5CB2FE] rounded-2xl pt-[3px] hover:shadow-lg transition-shadow duration-300 hover:scale-[1.02] transition-transform"
                  >
                    <div className="bg-white rounded-2xl p-4">
                      <div className="flex items-start gap-4 mb-4">
                        <img
                          src={
                            consultant?.profile_picture
                              ? `${SERVER_URL}${consultant.profile_picture}`
                              : `https://ui-avatars.com/api/?name=${consultant.full_name}&background=0040AB&color=fff&size=64`
                          }
                          alt={consultant?.full_name || "Consultant"}
                          className="w-16 h-16 rounded-full object-cover border-2 border-blue-100 flex-shrink-0"
                        />

                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between items-start">
                            <div>
                              <p className="font-semibold text-lg mb-1 truncate">
                                {consultant.full_name || "Unknown Consultant"}
                              </p>
                              <p className="text-gray-500 text-sm mb-3 truncate">
                                { consultant.category || "No specialization"}
                              </p>
                            </div>
                            
                            {/* Availability Status */}
                            <div className="flex flex-col items-end">
                              <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                                hasSlots 
                                  ? 'bg-green-100 text-green-800' 
                                  : 'bg-red-100 text-red-800'
                              }`}>
                                {hasSlots ? 'Available' : 'Fully Booked'}
                              </div>
                              {hasSlots && totalSlots > 0 && (
                                <div className="text-xs text-gray-500 mt-1">
                                  {totalSlots} slots in next week
                                </div>
                              )}
                            </div>
                          </div>
                          
                          <div className="flex flex-wrap gap-2 mb-3">
                            {consultant?.languages ? (
                              consultant.languages
                                .split(',')
                                .slice(0, 2)
                                .map((lang, idx) => (
                                  <span
                                    key={idx}
                                    className="px-2 py-1 bg-[#D9D9D9] rounded-full text-xs font-medium whitespace-nowrap"
                                  >
                                    {lang.trim()}
                                  </span>
                                ))
                            ) : (
                              <span className="text-gray-400 text-xs">No languages listed</span>
                            )}
                            
                            {consultant?.languages?.split(',').length > 2 && (
                              <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium">
                                +{consultant.languages.split(',').length - 2} more
                              </span>
                            )}

                            {consultant.experience && (
                              <span className="px-2 py-1 bg-white text-black border border-[#D9D9D9] rounded-full text-xs font-medium">
                                {consultant.experience.includes('years') ? consultant.experience : `${consultant.experience} years`}
                              </span>
                            )}
                          </div>
                          
                          {/* Next Available Slot */}
                          <div className="flex items-center gap-2 text-black/50 font-medium text-sm mb-2">
                            <Clock className="w-4 h-4 flex-shrink-0" />
                            <span className="truncate">
                              {hasSlots 
                                ? `Next available: ${formatDateDisplay(nextDate)}` 
                                : 'No slots available in next week'}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1">
                          <img src="/assets/images/icons/star.svg" className="w-4 h-4" alt="rating" />
                          <span className="font-medium text-sm">
                            {(consultant.rating || (3.7 + Math.random() * 0.6)).toFixed(1)}
                          </span>
                          <span className="text-gray-400 text-xs ml-1">
                            ({Math.floor(Math.random() * 100) + 10} reviews)
                          </span>
                        </div>

                        <div className="flex gap-2">
                          <button
                            onClick={() => navigate(`/user/consultant-profile/${consultant.id || consultant._id}`)}
                            className="cursor-pointer px-3 py-2 border-[1.5px] border-[#A2A2A2] rounded-xl text-gray-700 text-sm font-medium bg-[#F9FAFB] hover:bg-gray-50 transition whitespace-nowrap"
                          >
                            View Profile
                          </button>
                          <button
                            onClick={() => navigate(`/user/consultant-profile/${consultant.id || consultant._id}`)}
                            disabled={!hasSlots}
                            style={{
                              background: hasSlots 
                                ? 'linear-gradient(243.25deg, #DA0000 24.55%, #0062B9 74.14%)'
                                : '#cccccc',
                            }}
                            className={`cursor-pointer px-3 py-2 text-white rounded-xl text-sm font-medium hover:opacity-90 transition whitespace-nowrap ${!hasSlots ? 'cursor-not-allowed' : ''}`}
                          >
                            {hasSlots ? 'Book now' : 'No Slots'}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Refresh Button */}
          {!loading && (
            <div className="mt-8 text-center">
              <button
                onClick={fetchConsultants}
                className="bg-gradient-to-r from-gray-500 to-gray-700 text-white px-6 py-2 rounded-2xl font-medium hover:opacity-90 transition inline-flex items-center gap-2"
              >
                Refresh Consultants
              </button>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ConsultantFinder;