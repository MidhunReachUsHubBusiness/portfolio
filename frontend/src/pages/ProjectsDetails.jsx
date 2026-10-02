import { useNavigate, useParams } from 'react-router-dom'
import {
  FaBackward,
  FaCalendarAlt,
  FaCheckCircle,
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
import { SiExpress, SiJsonwebtokens, SiMongodb, SiTailwindcss } from "react-icons/si";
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
    { title: "Tailwind CSS", icon: <SiTailwindcss />, color: "text-blue-400" },
    { title: "Stripe", icon: <FaStripeS />, color: "text-blue-600" },
    { title: "Nodemailer", icon: <FaMailBulk />, color: "text-gray-500" },
    { title: "JWT", icon: <SiJsonwebtokens />, color: "text-purple-400" }
  ]

  return (
    <>

      <nav className='p-5 group mt-5'>
        <button onClick={() => navigate(-1)}
          className='flex gap-2 items-center'>
          <FaBackward className='group-hover:-translate-x-2 duration-400 transition-all' />
          <h1>Back to Projects</h1>
        </button>
      </nav>

      <section className='relative px-15 py-5 w-screen'>
        <div className='relative flex justify-between items-center'>

          <div className='w-2xl'>
            <div className='bg-blue-400 w-fit rounded-2xl py-1 px-3'>
              <h1>{fetchData?.project_type}</h1>
            </div>

            <h1 className='mt-5 text-7xl'>
              {fetchData?.name}
            </h1>

            <div className='mt-5 w-full'>
              <p className='text-2xl text-justify text-gray-400'>{fetchData?.description}</p>
            </div>

            <div className='flex space-x-10 mt-10'>

              <a href={fetchData?.link ? fetchData.link : undefined}
                className='flex items-center bg-blue-400 text-lg text-black font-semibold py-2 px-5 rounded-lg w-fit gap-2'
                target='_blank'
                rel='noopener noreferrer'
              >
                {fetchData?.link?.length > 3 ? "Live Demo" : "Unavailable"}
                <RiShareBoxFill size={25} />
              </a>

              <a href={fetchData?.code_link ? fetchData.code_link : undefined}
                className='flex items-center border-2 text-lg font-semibold py-2 px-5 rounded-lg w-fit gap-2'
                target='_blank'
                rel='noopener noreferrer'
              >
                <FaGithub size={25} />
                {fetchData?.code_link?.length > 3 ? "View Code" : "Unavailable"}
              </a>

            </div>

            <div className='flex justify-between mt-12'>

              <div className='flex items-center gap-2'>
                <FaCalendarAlt className='text-blue-400' size={35} />
                <div>
                  <h3 className='text-gray-400'>Project Duration</h3>
                  <p>{fetchData?.project_duration}</p>
                </div>
              </div>

              <div className='flex gap-2'>
                <FaUserFriends className='text-blue-400' size={45} />
                <div>
                  <h3 className='text-gray-400'>Team Size</h3>
                  <p>{fetchData?.team_size}</p>
                </div>
              </div>

              <div className='flex gap-2'>
                <FaDotCircle className='text-blue-400' size={45} />
                <div>
                  <h3 className='text-gray-400'>Status</h3>
                  <p>{fetchData?.status}</p>
                </div>
              </div>

            </div>
          </div>

          <div className='absolute top-10 right-0'>
            <img className='object-cover w-[70vw] lg:w-[45vw] rounded-2xl' src={fetchData?.img} alt="" />
          </div>

        </div>
      </section>

      <section className='flex justify-between px-15 mt-15 w-screen'>

        <div className='min-w-[48vw]'>
          <div className='flex gap-2 items-center'>
            <h1 className='text-3xl'>Project Overview</h1>
            <TfiLayoutLineSolid className='text-blue-400' size={30} />
          </div>

          <h1 className='mt-5 text-lg text-justify text-gray-300 w-2xl'>{fetchData?.project_overview}</h1>
        </div>

        <div className='relative w-full'>
          <div className='absolute left-0'>

            <div className='flex gap-3 items-center'>
              <FaKeycdn className='text-blue-400' size={30} />
              <h1 className='text-3xl'>Key Features</h1>
            </div>

            <div className='flex flex-col gap-4 mt-4'>
              {fetchData?.key_features?.map((feature, index) => (
                <div key={index} className='flex items-start gap-3'>
                  <FaCheckCircle className='text-green-400 mt-1 shrink-0' size={20} />
                  <p className='text-gray-300 text-base'>{feature ? feature : ""}</p>
                </div>
              ))}
            </div>

          </div>
        </div>

      </section>

      <section className='flex justify-between gap-20 px-15 mt-15 w-screen'>

        <div className='min-w-3xl'>

          <div className='flex items-center gap-3'>
            <TbBrandStackshare className='text-blue-400' size={35} />
            <h1 className='text-2xl'>Tech Stack</h1>
            <TfiLayoutLineSolid className='text-blue-400' size={30} />
          </div>
          <div className='grid grid-cols-4 gap-4 mt-6'>
            {fetchData?.techStack?.map((tech, index) => {

              const matchTech = techStack?.find(item => item?.title == tech?.title)

              return (
                <div key={index} className='flex flex-col items-center gap-4 bg-gray-800/50 border border-gray-700 p-4 rounded-xl'>
                  <div className={`${matchTech?.color} text-5xl shrink-0`}>
                    {matchTech?.icon}
                  </div>
                  <div className='flex flex-col items-center'>
                    <h3 className='text-white font-semibold text-base'>{tech.title}</h3>
                    <p className='text-gray-400 text-sm'>{tech.description}</p>
                  </div>
                </div>
              )
            })}
          </div>

        </div>

        <div className='w-full'>

          <div className='flex items-center gap-3 mb-10'>
            <FaHistory className='text-blue-400' size={30} />
            <h1 className='text-3xl font-bold'>Project Timeline</h1>
            <TfiLayoutLineSolid className='text-blue-400' size={30} />
          </div>
          <div className='relative pl-6 ml-4 border-l-4 border-blue-400/50 space-y-10'>
            {fetchData?.project_timeline?.map((item, index) => (
              <div key={index} className='relative group'>

                {/* Timeline Dot Icon on the line */}
                <div className='absolute -left-[33px] top-1.5 w-3.5 h-3.5 bg-blue-400 rounded-full ring-4 ring-gray-900 shadow-md' />

                {/* Timeline Content */}
                <div className='flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-1'>
                  <h3 className='text-xl font-semibold text-white'>
                    {index + 1}. {item.title}
                  </h3>
                  <span className='text-sm text-gray-400 font-medium'>
                    ({item.time})
                  </span>
                </div>

                <p className='text-gray-400 text-sm sm:text-base max-w-2xl'>
                  {item.description}
                </p>

              </div>
            ))}
          </div>

        </div>

      </section>

      <footer className='px-15 mt-15 mb-10'>
        <div className='flex justify-between w-full h-fit bg-gradient-to-r from-purple-900 via-violet-900 to-indigo-900 rounded-lg'>

          <div className='flex items-center gap-5 p-10'>
            <div className='py-2.5 px-2.5 bg-purple-300/45 rounded-full'>
              <FaTelegramPlane size={50} />
            </div>
            <div>
              <h1 className='text-3xl'>Interested in this Project ?</h1>
              <p className='text-gray-300 text-lg'>Feel free to check out the live demo or view the source code on GitHub.</p>
            </div>
          </div>

          <div className='flex items-center space-x-10 pr-12'>

            <a href={fetchData?.link ? fetchData.link : undefined}
              className='flex items-center bg-indigo-500 text-lg text-gray-200 font-semibold py-2 px-5 rounded-lg w-fit gap-2'
              target='_blank'
              rel='noopener noreferrer'
            >
              {fetchData?.link?.length > 3 ? "Live Demo" : "Unavailable"}
              <RiShareBoxFill size={25} />
            </a>

            <a href={fetchData?.code_link ? fetchData.code_link : undefined}
              className='flex items-center border-2 text-lg font-semibold py-2 px-5 rounded-lg w-fit gap-2'
              target='_blank'
              rel='noopener noreferrer'
            >
              <FaGithub size={25} />
              {fetchData?.code_link?.length > 3 ? "View Code" : "Unavailable"}
            </a>

          </div>

        </div>
      </footer>

    </>
  )
}

export default ProjectsDetails