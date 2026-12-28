const motion = matchMedia('(min-width:769px) and (min-height:550px) and (prefers-reduced-motion:no-preference)')
const dial = document.querySelector('.dial')
const rows = [...document.querySelectorAll('article')]
const temps = [72,65,68,70,72]
function scrub(){
  const first = rows[0].getBoundingClientRect()
  const progress = Math.max(0, Math.min(4, (innerHeight*.16-first.top)/first.height))
  const i = Math.floor(progress)
  const t = temps[i]+(progress-i)*((temps[i+1]??temps[i])-temps[i])
  dial.style.setProperty('--angle', (t-68)*22+'deg')
  dial.style.setProperty('--tone','oklch(90% .065 '+(65+(72-t)*24)+')')
  dial.style.transform = 'translateY('+progress*2+'svh)'
  dial.firstElementChild.textContent = Math.round(t)+'°'
  dial.lastElementChild.textContent = rows[Math.round(progress)].firstElementChild.textContent
}
const observer = new IntersectionObserver(entries=>{
  for(const entry of entries) if(entry.isIntersecting){
    if(motion.matches) entry.target.animate([{opacity:.3,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:240,easing:'ease-out'})
    observer.unobserve(entry.target)
  }
})
document.querySelectorAll('figure').forEach(el=>observer.observe(el))
function configure(){
  if(motion.matches){
    addEventListener('scroll',scrub,{passive:true})
    addEventListener('resize',scrub)
    scrub()
  }else{
    removeEventListener('scroll',scrub)
    removeEventListener('resize',scrub)
    dial.removeAttribute('style')
    dial.firstElementChild.textContent='72°'
    dial.lastElementChild.textContent='Heating'
  }
}
motion.onchange=configure
configure()

const form = document.querySelector('form')
const fields = [...form.querySelectorAll('input, textarea')]
form.noValidate = true
function check(field){
  const error = !field.value.trim()?'Please complete this field.':field.validationMessage
  field.nextElementSibling.textContent=error
  field.setAttribute('aria-invalid',String(Boolean(error)))
  return !error
}
fields.forEach(field=>field.onblur=()=>check(field))
form.onsubmit=event=>{
  event.preventDefault()
  const invalid = fields.filter(field=>!check(field))
  if(invalid.length) return invalid[0].focus()
  const button = form.querySelector('button')
  button.disabled=true
  const [name,email,message]=fields.map(field=>field.value.trim())
  form.querySelector('[role=status]').textContent='Send the draft in your email app. If it didn’t open, email heatingprofessional@gmail.com directly.'
  location.href=form.action+'?subject=Service%20request&body='+encodeURIComponent(name+'\n'+email+'\n\n'+message)
  setTimeout(()=>button.disabled=false,2500)
}
