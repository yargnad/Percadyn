cmake_minimum_required(VERSION 3.20)
project(percadyn_native VERSION 1.0.0 LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_POSITION_INDEPENDENT_CODE ON)

set(CMAKE_RUNTIME_OUTPUT_DIRECTORY "${CMAKE_BINARY_DIR}")
set(CMAKE_LIBRARY_OUTPUT_DIRECTORY "${CMAKE_BINARY_DIR}")
foreach(CFG DEBUG RELEASE RELWITHDEBINFO MINSIZEREL)
  set(CMAKE_RUNTIME_OUTPUT_DIRECTORY_${CFG} "${CMAKE_BINARY_DIR}")
  set(CMAKE_LIBRARY_OUTPUT_DIRECTORY_${CFG} "${CMAKE_BINARY_DIR}")
endforeach()

set(PERCADYN_HOST_SOURCES
  percadyn-host/src/main.cpp
  percadyn-host/src/plugin_host.cpp
)
if(WIN32)
  list(APPEND PERCADYN_HOST_SOURCES percadyn-host/percadyn.rc)
endif()

add_executable(percadyn-host ${PERCADYN_HOST_SOURCES})
target_include_directories(percadyn-host PRIVATE percadyn-host/include)

if(UNIX AND NOT APPLE)
  target_link_libraries(percadyn-host PRIVATE dl pthread)
elseif(APPLE)
  target_link_libraries(percadyn-host PRIVATE dl pthread "-framework AudioToolbox" "-framework CoreAudio" "-framework CoreFoundation")
elseif(WIN32)
  target_link_libraries(percadyn-host PRIVATE ws2_32)
endif()

# --- Sample Native CLAP 1.2 Binary Plugin (Compiled as real .clap shared library) ---
add_library(percadyn_warmth SHARED sample-plugins/percadyn_clap_warmth.cpp)
target_include_directories(percadyn_warmth PRIVATE percadyn-host/include)
set_target_properties(percadyn_warmth PROPERTIES
  PREFIX ""
  SUFFIX ".clap"
  LIBRARY_OUTPUT_DIRECTORY "${CMAKE_BINARY_DIR}/plugins/clap"
  RUNTIME_OUTPUT_DIRECTORY "${CMAKE_BINARY_DIR}/plugins/clap"
)

# --- Sample Native LADSPA 1.1 Binary Plugin (Compiled as real .so/.dylib/.dll) ---
add_library(percadyn_filter SHARED sample-plugins/percadyn_ladspa_filter.cpp)
target_include_directories(percadyn_filter PRIVATE percadyn-host/include)
set_target_properties(percadyn_filter PROPERTIES
  PREFIX ""
  LIBRARY_OUTPUT_DIRECTORY "${CMAKE_BINARY_DIR}/plugins/ladspa"
  RUNTIME_OUTPUT_DIRECTORY "${CMAKE_BINARY_DIR}/plugins/ladspa"
)

foreach(CFG DEBUG RELEASE RELWITHDEBINFO MINSIZEREL)
  set_target_properties(percadyn_warmth PROPERTIES
    LIBRARY_OUTPUT_DIRECTORY_${CFG} "${CMAKE_BINARY_DIR}/plugins/clap"
    RUNTIME_OUTPUT_DIRECTORY_${CFG} "${CMAKE_BINARY_DIR}/plugins/clap"
  )
  set_target_properties(percadyn_filter PROPERTIES
    LIBRARY_OUTPUT_DIRECTORY_${CFG} "${CMAKE_BINARY_DIR}/plugins/ladspa"
    RUNTIME_OUTPUT_DIRECTORY_${CFG} "${CMAKE_BINARY_DIR}/plugins/ladspa"
  )
endforeach()
