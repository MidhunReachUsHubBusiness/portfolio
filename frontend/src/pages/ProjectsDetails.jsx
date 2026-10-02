import { useNavigate, useParams } from 'react-router-dom'
import {
  FaBackward,
  FaCalendarAlt,
  FaCheckCircle,
  FaCloud,
  FaDotCircle,
  FaGithub,
  FaHistory,
  FaKeycdn,
  FaMailBulk,
  FaNodeJs,
  FaReact,
  FaStripeS,
  FaTelegramPlane,
  FaUserFriends
} from "react-icons/fa";
import { RiShareBoxFill } from "react-icons/ri";
import { TfiLayoutLineSolid } from "react-icons/tfi";
import { TbBrandStackshare } from "react-icons/tb";
import { SiExpress, SiJsonwebtokens, SiMongodb, SiSocketdotio, SiTailwindcss } from "react-icons/si";
import { projects } from '../config/Datas'
import { useEffect } from 'react';

const ProjectsDetails = () => {

  useEffect(() => {
    window.scrollTo({
      top: 0,
      behavior: "smooth"
    })
  }, [])

  const { details } = useParams()
  const navigate = useNavigate()

  const fetchData = projects.find(data => details == data.name)

  const techStack = [
    { title: "React JS", icon: <FaReact />, color: "text-blue-400" },
    { title: "Node JS", icon: <FaNodeJs />, color: "text-green-500" },
    { title: "Express JS", icon: <SiExpress />, color: "text-gray-500" },
    { title: "MongoDB", icon: <SiMongodb />, color: "text-green-500" },
    { title: "Socket.io", icon: <SiSocketdotio />, color: "text-green-500" },
    { title: "Tailwind CSS", icon: <SiTailwindcss />, color: "text-blue-400" },
    { title: "Stripe", icon: <FaStripeS />, color: "text-blue-600" },
    { title: "Nodemailer", icon: <FaMailBulk />, color: "text-gray-500" },
    { title: "JWT", icon: <SiJsonwebtokens />, color: "text-purple-400" },
    { title: "Cloudinary", icon: <FaCloud />, color: "text-blue-500" },
  ]

  return (
    <div className="w-full overflow-x-hidden text-white bg-black min-h-screen">

      <nav className='p-5 group mt-5'>
        <button onClick={() => navigate(-1)}
          className='flex gap-2 items-center cursor-pointer'>
          <FaBackward className='group-hover:-translate-x-2 duration-400 transition-all' />
          <span>Back to Projects</span>
        </button>
      </nav>

      {/* Hero Section */}
      <section className='relative px-6 md:px-15 py-5 w-full'>
        <div className='flex flex-col lg:flex-row justify-between items-start lg:items-center gap-10'>

          <div className='w-full lg:max-w-2xl'>
            <div className='bg-blue-400 text-black font-medium w-fit rounded-2xl py-1 px-3'>
              <span>{fetchData?.project_type}</span>
            </div>

            <h1 className='mt-5 text-4xl sm:text-6xl lg:text-7xl font-bold'>
              {fetchData?.name}
            </h1>

            <div className='mt-5 w-full'>
              <p className='text-lg sm:text-2xl text-justify text-gray-400'>{fetchData?.description}</p>
            </div>

            <div className='flex flex-wrap gap-4 mt-8'>
              <a href={fetchData?.link ? fetchData.link : undefined}
                className='flex items-center bg-blue-400 text-base sm:text-lg text-black font-semibold py-2 px-5 rounded-lg gap-2'
                target='_blank'
                rel='noopener noreferrer'
              >
                {fetchData?.link?.length > 3 ? "Live Demo" : "Unavailable"}
                <RiShareBoxFill size={22} />
              </a>

              <a href={fetchData?.code_link ? fetchData.code_link : undefined}
                className='flex items-center border-2 border-white/20 hover:border-white text-base sm:text-lg font-semibold py-2 px-5 rounded-lg gap-2 transition-colors'
                target='_blank'
                rel='noopener noreferrer'
              >
                <FaGithub size={22} />
                {fetchData?.code_link?.length > 3 ? "View Code" : "Unavailable"}
              </a>
            </div>

            <div className='grid grid-cols-1 sm:grid-cols-3 gap-6 mt-12'>
              <div className='flex items-center gap-3'>
                <FaCalendarAlt className='text-blue-400 shrink-0' size={30} />
                <div>
                  <h3 className='text-gray-400 text-sm'>Project Duration</h3>
                  <p className='font-medium'>{fetchData?.project_duration}</p>
                </div>
              </div>

              <div className='flex items-center gap-3'>
                <FaUserFriends className='text-blue-400 shrink-0' size={35} />
                <div>
                  <h3 className='text-gray-400 text-sm'>Team Size</h3>
                  <p className='font-medium'>{fetchData?.team_size}</p>
                </div>
              </div>

              <div className='flex items-center gap-3'>
                <FaDotCircle className='text-blue-400 shrink-0' size={35} />
                <div>
                  <h3 className='text-gray-400 text-sm'>Status</h3>
                  <p className='font-medium'>{fetchData?.status}</p>
                </div>
              </div>
            </div>
          </div>

          <div className='w-full lg:w-[42vw]'>
            <img className='object-cover w-full rounded-2xl shadow-lg shadow-blue-900/10' src={fetchData?.img} alt="" />
          </div>

        </div>
      </section>

      {/* Overview & Key Features Section */}
      <section className='flex flex-col lg:flex-row justify-between gap-12 px-6 md:px-15 mt-20 w-full'>
        <div className='w-full lg:w-1/2'>
          <div className='flex gap-2 items-center'>
            <h2 className='text-2xl sm:text-3xl font-bold'>Project Overview</h2>
            <TfiLayoutLineSolid className='text-blue-400' size={30} />
          </div>
          <p className='mt-5 text-base sm:text-lg text-justify text-gray-300 leading-relaxed'>{fetchData?.project_overview}</p>
        </div>

        <div className='w-full lg:w-1/2'>
          <div className='flex gap-3 items-center'>
            <FaKeycdn className='text-blue-400' size={30} />
            <h2 className='text-2xl sm:text-3xl font-bold'>Key Features</h2>
          </div>

          <div className='flex flex-col gap-4 mt-6'>
            {fetchData?.key_features?.map((feature, index) => (
              <div key={index} className='flex items-start gap-3'>
                <FaCheckCircle className='text-green-400 mt-1 shrink-0' size={18} />
                <p className='text-gray-300 text-base'>{feature ? feature : ""}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Tech Stack & Timeline Section */}
      <section className='flex flex-col lg:flex-row justify-between gap-16 px-6 md:px-15 mt-20 w-full'>

        <div className='w-full lg:w-1/2'>
          <div className='flex items-center gap-3 mb-6'>
            <TbBrandStackshare className='text-blue-400' size={35} />
            <h2 className='text-2xl sm:text-3xl font-bold'>Tech Stack</h2>
            <TfiLayoutLineSolid className='text-blue-400' size={30} />
          </div>

          <div className='grid grid-cols-2 sm:grid-cols-3 gap-4'>
            {fetchData?.techStack?.map((tech, index) => {
              const matchTech = techStack?.find(item => item?.title == tech?.title)
              return (
                <div key={index} className='flex flex-col justify-center items-center text-center gap-3 bg-gray-800/40 border border-gray-700/60 p-4 rounded-xl hover:bg-gray-800/70 transition-colors'>
                  <div className={`${matchTech?.color} text-4xl shrink-0`}>
                    {matchTech?.icon}
                  </div>
                  <div>
                    <h3 className='text-white font-semibold text-sm sm:text-base'>{tech?.title}</h3>
                    <p className='text-gray-400 text-xs mt-0.5'>{tech?.description}</p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        <div className='w-full lg:w-1/2'>
          <div className='flex items-center gap-3 mb-8'>
            <FaHistory className='text-blue-400' size={30} />
            <h2 className='text-2xl sm:text-3xl font-bold'>Project Timeline</h2>
            <TfiLayoutLineSolid className='text-blue-400' size={30} />
          </div>

          <div className='relative pl-6 ml-2 border-l-4 border-blue-400/50 space-y-8'>
            {fetchData?.project_timeline?.map((item, index) => (
              <div key={index} className='relative group'>
                <div className='absolute -left-[31px] top-1.5 w-3.5 h-3.5 bg-blue-400 rounded-full ring-4 ring-black shadow-md' />

                <div className='flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-1'>
                  <h3 className='text-lg sm:text-xl font-semibold text-white'>
                    {index + 1}. {item.title}
                  </h3>
                  <span className='text-sm text-blue-400 font-medium'>
                    ({item.time})
                  </span>
                </div>

                <p className='text-gray-400 text-sm sm:text-base'>
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>

      </section>

      {/* Footer Call to Action */}
      <footer className='px-6 md:px-15 mt-20 mb-12 w-full'>
        <div className='flex flex-col lg:flex-row justify-between items-center gap-8 w-full p-8 sm:p-10 bg-gradient-to-r from-purple-900 via-violet-900 to-indigo-900 rounded-2xl shadow-xl'>

          <div className='flex flex-col sm:flex-row items-center sm:items-start gap-5 text-center sm:text-left'>
            <div className='p-4 bg-purple-300/20 rounded-full shrink-0'>
              <FaTelegramPlane size={40} className='text-purple-200' />
            </div>
            <div>
              <h2 className='text-2xl sm:text-3xl font-bold'>Interested in this Project?</h2>
              <p className='text-gray-300 text-base sm:text-lg mt-1'>Feel free to check out the live demo or view the source code on GitHub.</p>
            </div>
          </div>

          <div className='flex flex-wrap justify-center gap-4 shrink-0'>
            <a href={fetchData?.link ? fetchData.link : undefined}
              className='flex items-center bg-indigo-500 hover:bg-indigo-600 text-base sm:text-lg text-white font-semibold py-2.5 px-6 rounded-lg gap-2 transition-colors'
              target='_blank'
              rel='noopener noreferrer'
            >
              {fetchData?.link?.length > 3 ? "Live Demo" : "Unavailable"}
              <RiShareBoxFill size={22} />
            </a>

            <a href={fetchData?.code_link ? fetchData.code_link : undefined}
              className='flex items-center border-2 border-white/30 hover:border-white text-base sm:text-lg font-semibold py-2.5 px-6 rounded-lg gap-2 transition-colors'
              target='_blank'
              rel='noopener noreferrer'
            >
              <FaGithub size={22} />
              {fetchData?.code_link?.length > 3 ? "View Code" : "Unavailable"}
            </a>
          </div>

        </div>
      </footer>

    </div>
  )
}

export default ProjectsDetails