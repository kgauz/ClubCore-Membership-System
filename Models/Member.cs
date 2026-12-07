
using System.ComponentModel.DataAnnotations;

namespace ClubMembershipAPI.Models
{
    public class Member
    {
        public int Id { get; set; }

        [Required(ErrorMessage = "Name is required.")]
        [StringLength(100)]
        public string Name { get; set; } = string.Empty;

        [Required(ErrorMessage = "Email is required.")]
        [EmailAddress(ErrorMessage = "Enter a valid email address.")]
        public string Email { get; set; } = string.Empty;

        [Required(ErrorMessage = "Membership type is required.")]
        [RegularExpression("^(Player|Supporter|Junior)$",
            ErrorMessage = "Membership must be Player, Supporter or Junior.")]
        public string MembershipType { get; set; } = string.Empty;
    }
}
