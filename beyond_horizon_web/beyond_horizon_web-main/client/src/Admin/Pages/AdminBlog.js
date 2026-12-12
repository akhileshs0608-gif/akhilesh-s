import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { SERVER_URL } from '../../config/config';
import { CKEditor } from '@ckeditor/ckeditor5-react';
import ClassicEditor from '@ckeditor/ckeditor5-build-classic';
import SideBar from '../Layout/Sidebar';
import Header from '../Layout/Header';
import '../Style/style.css';

export default function AdminBlog() {

  const [activeTab, setActiveTab] = useState('Lists');
  const [editBlog, setEditBlog] = useState(null);


  const [form, setForm] = useState({
    blogTitle: '',
    metaTitle: '',
    metaDescription: '',
    slug: '',
    metaTags: '',
    breadcrumb: '',
    featuredImage: null,
    additionalMedia: null,
    shortSummary: '',
    contentBody: '',
  });

  const [contentBody, setContentBody] = useState(editBlog?.contentBody || '');

  useEffect(() => {
    if (editBlog) {
      setContentBody(editBlog.contentBody || '');
    }
  }, [editBlog]);


  const handleChange = (e) => {
    const { name, value, files } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: files ? files[0] : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const formData = new FormData();
    for (const key in form) {
      if (form[key]) {
        formData.append(key, form[key]);
      }
    }

    try {
      const response = await axios.post(`${SERVER_URL}/api/user/blogs`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      // Show success toast
      toast.success('Blog saved successfully!');
      console.log('Blog saved successfully:', response.data);
      // Optionally reset the form after success
      setForm({
        blogTitle: '',
        metaTitle: '',
        metaDescription: '',
        slug: '',
        metaTags: '',
        breadcrumb: '',
        featuredImage: null,
        additionalMedia: null,
        shortSummary: '',
        contentBody: '',
      });
    } catch (error) {
      // Show error toast
      toast.error('Error saving blog. Please try again.');
      console.error('Error saving blog:', error.response?.data || error.message);
    }
  };


  const [blogs, setBlogs] = useState([]);

  useEffect(() => {
    axios
      .get(`${SERVER_URL}/api/user/blogs`)
      .then((response) => {
        setBlogs(response.data);
      })
      .catch((error) => {
        console.error('There was an error fetching the blogs:', error);
      });
  }, []);

  const [confirmDelete, setConfirmDelete] = useState(null); 

  const handleDelete = async (id) => {
    try {
      const response = await axios.delete(`${SERVER_URL}/api/user/blogs/${id}`);
      if (response.status === 200) {
        setBlogs(prevBlogs => prevBlogs.filter(blog => blog.id !== id));
        setConfirmDelete(null); 
        toast.success('Blog deleted successfully.')
      }
    } catch (error) {
      toast.error('Something went wrong while deleting.');
    }
  };


  return (
    <div className='d-flex flex-column vh-100'>
      <Header />
      <div className='d-lg-flex view-content'>
        <SideBar />
        <div className='Admin-content'>
          <div className="toasts-container">
            <toast />
          </div>
          <div className='bg-gradient-to-r from-[#44A9DE] to-[#0D4A8D] pb-[2px] mt-4'>
            <div className="Tab-views bg-[#eef4ff] px-4">
            {['Lists', 'Create', 'Edit'].map((tab) => (
              <div
                key={tab}
                className={`py-2 px-3 text-center ${activeTab === tab ? 'bg-gradient-to-r from-[#44A9DE] to-[#0D4A8D] fw-bold text-white' : 'text-black bg-white border fw-medium'}`}
                style={{ cursor: 'pointer', borderTopLeftRadius: '10px', borderTopRightRadius: '10px' }}
                onClick={() => {
                  if (tab === 'Edit') {
                    toast.error('Please choose a blog to edit');
                    return;
                  }
                  setActiveTab(tab);
                }}
              >
                {tab}
              </div>
            ))}
          </div>
          </div>
          <div className='w-100 p-4'>
            {activeTab === 'Lists' &&
              <div>
                <h2 className="cs_section_title cs_semibold fs-5 mb-3">Blog Lists</h2>
                {blogs.length > 0 ?
                  (blogs.map((blog, index) => (
                    <div key={index} className="col-lg-12 wow fadeInUp mb-3">
                      <div className="bg-white p-3 my-shadow rounded d-lg-flex align-items-center justify-content-between gap-3">
                        <div className='d-lg-flex align-items-center gap-4'>
                          <h3 className="cs_post_title fs-6 cs_semibold mb-0">
                            {index + 1}. {blog.blogTitle}
                          </h3>
                          <p className="mb-0">{new Date(blog.createdAt).toLocaleDateString()}</p>
                        </div>
                        <div className='d-flex justify-content-center'>
                          <button className='btn text-white bg-success fw-semibold' onClick={() => { setEditBlog(blog);; setActiveTab('Edit') }}>Edit</button>
                          <a href={`/blog/${blog.slug}`} className='px-[12px] py-[6px] rounded text-white bg-[#0D4A8D] fw-semibold ms-2'>View</a>
                          <button className='btn text-white bg-danger fw-semibold ms-2' onClick={() => setConfirmDelete(blog)}> Delete</button>
                        </div>
                      </div>
                    </div>
                  ))) : (
                    <div className='blur-blog d-flex justify-content-center align-items-center text-black fw-bold cs_fs_45 border rounded' style={{ padding: '200px 0' }}>
                      Comming Soon
                    </div>
                  )}
              </div>
            }

            {activeTab === 'Create' &&
              <div>
                <h2 className="cs_section_title cs_semibold fs-5 mb-3">Create Blogs</h2>
                <form className="d-flex flex-column gap-3">
                  <div className="d-flex flex-column">
                    <div>
                      <label className="mb-1 fw-medium text-black">Blog Title</label>
                    </div>
                    <div className='w-[100%]'>
                      <input
                        type="text"
                        name="blogTitle"
                        value={form.blogTitle}
                        onChange={handleChange}
                        className="border rounded px-3 py-2 w-100"
                      />
                    </div>
                  </div>

                  <div className="d-flex flex-column">
                    <div>
                      <label className="mb-1 fw-medium text-black">Meta Title</label>
                    </div>
                    <div>
                      <input
                        type="text"
                        name="metaTitle"
                        value={form.metaTitle}
                        onChange={handleChange}
                        className="border rounded px-3 py-2 w-100"
                      />
                    </div>
                  </div>

                  <div className="d-flex flex-column">
                    <div>
                      <label className="mb-1 fw-medium text-black">Meta Description</label>
                    </div>
                    <div>
                      <textarea
                        name="metaDescription"
                        value={form.metaDescription}
                        onChange={handleChange}
                        className="border rounded px-3 py-2 w-100"
                        rows="3"
                      />
                    </div>
                  </div>

                  <div className="d-flex flex-column">
                    <div>
                      <label className="mb-1 fw-medium text-black">Slug/URL</label>
                    </div>
                    <div>
                      <input
                        type="text"
                        name="slug"
                        value={form.slug}
                        onChange={handleChange}
                        className="border rounded px-3 py-2 w-100"
                      />
                    </div>
                  </div>

                  <div className="d-flex flex-column">
                    <div>
                      <label className="mb-1 fw-medium text-black">Meta Tags (comma-separated)</label>
                    </div>
                    <div>
                      <input
                        type="text"
                        name="metaTags"
                        value={form.metaTags}
                        onChange={handleChange}
                        className="border rounded px-3 py-2 w-100"
                      />
                    </div>
                  </div>

                  <div className="d-flex flex-column">
                    <div>
                      <label className="mb-1 fw-medium text-black">Breadcrumb</label>
                    </div>
                    <div>
                      <input
                        type="text"
                        name="breadcrumb"
                        value={form.breadcrumb}
                        onChange={handleChange}
                        className="border rounded px-3 py-2 w-100"
                      />
                    </div>
                  </div>

                  <div className="d-flex flex-column">
                    <div className='d-flex justify-content-between'>
                      <label className="mb-1 fw-medium text-black">Featured Image</label>
                      <span style={{ color: '#FF0000' }}>* Upload below 1 mb. *</span>
                    </div>
                    <div>
                      <input
                        type="file"
                        name="featuredImage"
                        accept="image/*"
                        onChange={handleChange}
                        className="border rounded px-3 py-2 w-100 bg-white"
                      />
                    </div>
                  </div>

                  <div className="d-flex flex-column">
                    <div>
                      <label className="mb-1 fw-medium text-black">Additional Media</label>
                    </div>
                    <div>
                      <input
                        type="file"
                        name="additionalMedia"
                        accept="image/*,video/*"
                        onChange={handleChange}
                        className="border rounded px-3 py-2 w-100 bg-white"
                      />
                    </div>
                  </div>

                  <div className="d-flex flex-column">
                    <div>
                      <label className="mb-1 fw-medium text-black">Short Summary</label>
                    </div>
                    <div>
                      <textarea
                        name="shortSummary"
                        value={form.shortSummary}
                        onChange={handleChange}
                        className="border rounded px-3 py-2 w-100"
                        rows="3"
                      />
                    </div>
                  </div>

                  <div className="d-flex flex-column">
                    <div>
                      <label className="mb-1 fw-medium text-black">Content Body (Rich Format)</label>
                    </div>
                    <CKEditor
                      editor={ClassicEditor}
                      config={{
                        toolbar: [
                          'heading', '|',
                          'bold', 'italic', 'link', 'bulletedList', 'numberedList', 'blockQuote', '|',
                          'undo', 'redo'
                        ],
                        heading: {
                          options: [
                            { model: 'paragraph', title: 'Paragraph', class: 'ck-heading_paragraph' },
                            { model: 'heading1', view: 'h1', title: 'Heading 1', class: 'ck-heading_heading1' },
                            { model: 'heading2', view: 'h2', title: 'Heading 2', class: 'ck-heading_heading2' },
                            { model: 'heading3', view: 'h3', title: 'Heading 3', class: 'ck-heading_heading3' },
                            { model: 'heading4', view: 'h4', title: 'Heading 4', class: 'ck-heading_heading4' },
                            { model: 'heading5', view: 'h5', title: 'Heading 5', class: 'ck-heading_heading5' },
                            { model: 'heading6', view: 'h6', title: 'Heading 6', class: 'ck-heading_heading6' },
                          ]
                        }
                      }}
                      data={form.contentBody}
                      onChange={(event, editor) => {
                        const data = editor.getData();
                        setForm((prev) => ({
                          ...prev,
                          contentBody: data,
                        }));
                      }}
                    />
                  </div>
                  <div className='d-flex justify-content-center'>
                    <button onClick={handleSubmit} type='submit' className="px-5 border-0 text-white py-2 fw-semibold behond-button" style={{ borderRadius: '100px', cursor: 'pointer' }}>Submit</button>
                  </div>
                </form>
              </div>
            }

            {activeTab === 'Edit' && editBlog && (
              <div>
                <h2 className="cs_section_title cs_semibold fs-5 mb-3">Edit Blog</h2>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();

                    const formData = new FormData(e.target);
                    formData.append("id", editBlog.id);
                    formData.append("contentBody", contentBody);

                    try {
                      const res = await fetch(`${SERVER_URL}/api/user/blogs/update`, {
                        method: "POST",
                        body: formData,
                      });
                      const data = await res.json();
                      if (data.message === "Blog updated successfully") {
                        toast.success("Blog updated successfully");
                        setActiveTab("Lists");
                        setEditBlog(null);
                      }
                    } catch (error) {
                      console.error(error);
                    }
                  }}
                >
                  <div className="mb-3">
                    <label className='mb-1 fw-medium text-black'>Blog Title</label>
                    <input type="text" name="blogTitle" defaultValue={editBlog.blogTitle} className="form-control" required />
                  </div>
                  <div className="mb-3">
                    <label className='mb-1 fw-medium text-black'>Meta Title</label>
                    <input type="text" name="metaTitle" defaultValue={editBlog.metaTitle} className="form-control" required />
                  </div>
                  <div className="mb-3">
                    <label className='mb-1 fw-medium text-black'>Meta Description</label>
                    <textarea name="metaDescription" defaultValue={editBlog.metaDescription} className="form-control" required />
                  </div>

                  <div className="mb-3">
                    <label className='mb-1 fw-medium text-black'>Slug / URL</label>
                    <input type="text" name="slug" defaultValue={editBlog.slug} className="form-control" required />
                  </div>
                  <div className="mb-3">
                    <label className='mb-1 fw-medium text-black'>Meta Tags</label>
                    <input type="text" name="metaTags" defaultValue={editBlog.metaTags} className="form-control" required />
                  </div>
                  <div className="mb-3">
                    <label className='mb-1 fw-medium text-black'>Breadcrumb</label>
                    <input type="text" name="breadcrumb" defaultValue={editBlog.breadcrumb} className="form-control" required />
                  </div>
                  <div className="mb-3">
                    <div className='d-flex justify-content-between'>
                      <label className='mb-1 fw-medium text-black'>Update Featured Image</label>
                      <span style={{ color: '#FF0000' }}>* Upload below 1 mb. *</span>
                    </div>
                    <input type="file" name="featuredImage" className="form-control" />
                  </div>
                  <div className="mb-3">
                    <label className='mb-1 fw-medium text-black'>Update Additional Media</label>
                    <input type="file" name="additionalMedia" className="form-control" />
                  </div>
                  <div className="mb-3">
                    <label className='mb-1 fw-medium text-black'>Short Summary</label>
                    <textarea name="shortSummary" defaultValue={editBlog.shortSummary} className="form-control" required />
                  </div>
                  <div className="mb-3">
                    <label className='mb-1 fw-medium text-black'>Content Body</label>
                    <CKEditor
                      editor={ClassicEditor}
                      data={contentBody}
                      config={{
                        toolbar: [
                          'heading', '|',
                          'bold', 'italic', 'link', 'bulletedList', 'numberedList', 'blockQuote', '|',
                          'undo', 'redo'
                        ],
                        heading: {
                          options: [
                            { model: 'paragraph', title: 'Paragraph', class: 'ck-heading_paragraph' },
                            { model: 'heading1', view: 'h1', title: 'Heading 1', class: 'ck-heading_heading1' },
                            { model: 'heading2', view: 'h2', title: 'Heading 2', class: 'ck-heading_heading2' },
                            { model: 'heading3', view: 'h3', title: 'Heading 3', class: 'ck-heading_heading3' },
                            { model: 'heading4', view: 'h4', title: 'Heading 4', class: 'ck-heading_heading4' },
                            { model: 'heading5', view: 'h5', title: 'Heading 5', class: 'ck-heading_heading5' },
                            { model: 'heading6', view: 'h6', title: 'Heading 6', class: 'ck-heading_heading6' },
                          ]
                        }
                      }}
                      onChange={(event, editor) => {
                        const data = editor.getData();
                        setContentBody(data);
                      }}
                    />
                  </div>
                  <div className='d-flex justify-content-center'>
                    <button type='submit' className="px-5 border-0 text-white py-2 fw-semibold behond-button" style={{ borderRadius: '100px', cursor: 'pointer' }}>Update Blog</button>
                  </div>
                </form>
              </div>
            )}


            {confirmDelete && (
              <div className="modal show fade" style={{ display: 'block', backgroundColor: 'rgba(0,0,0,0.5)' }}>
                <div className="modal-dialog modal-dialog-centered">
                  <div className="modal-content">
                    <div className="modal-header">
                      <h5 className="modal-title">Confirm Deletion</h5>
                      <button type="button" className="btn-close" onClick={() => setConfirmDelete(null)}></button>
                    </div>
                    <div className="modal-body text-black">
                      Are you sure you want to delete <strong>{confirmDelete.blogTitle}</strong>?
                    </div>
                    <div className="modal-footer">
                      <button className="btn btn-secondary" onClick={() => setConfirmDelete(null)}>Cancel</button>
                      <button className="btn btn-danger" onClick={() => handleDelete(confirmDelete.id)}>Yes, Delete</button>
                    </div>
                  </div>
                </div>
              </div>
            )}


          </div>
        </div>
      </div>
      <style>
        {`
          h1{font-size: 30px;}
          h2{font-size: 25px;}
          h3{font-size: 20px;}
        `}
      </style>
    </div>
  );
}
